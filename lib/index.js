/**
 * /btw 侧问插件 —— 宿主半边（零 import 版）。
 *
 * 为什么零 import：DSHM 端侧把插件装在 profile 的 node_modules 下，
 * 而 @deepseek-ai/dsh-commands、dsh-llm 等核心包只在 cores 的 node_modules 里，
 * profile 下解析不到。宿主半边只依赖 ctx 服务（commands / llm）与 invocation.agent，
 * 因此不需要任何核心包 import。
 *
 * 行为：
 * 1. 注册 `/btw` 斜杠命令（带 input.hint，斜杠管线自动认领 `/btw ` 令牌）。
 * 2. 处理器：独立 ctx.llm.stream 推理。上下文 = 已落盘历史（session.deriveMessages）
 *    + 最近的工具调用摘要 + **当前这一轮的实时进度**（订阅 agent/assistant-stream
 *    得到，主任务还在思考/调工具时也能看到），不碰主 Agent 的 inbox / 会话表面。
 * 3. 写入 log-only 事件 btw/ask、btw/answer（不带 surfaceOp，永不进模型表面）。
 * 4. 返回 JSON 文本 {note, answer} 给客户端弹窗（命令卡已被客户端抑制）。
 */

export const name = 'btw'
export const inject = ['commands', 'llm']

const DEFAULTS = {
  enabled: true,
  systemPrompt:
    '你是并行侧问助手。主任务可能仍在进行中：请结合【已完成对话历史】【最近完成的工具调用】与【主任务当前这一轮：实时进度】简洁作答，不使用任何工具。',
  maxHistoryMessages: 40,
  model: null,
}

/** 合并 profile config 与默认值。 */
export function normalizeConfig(raw) {
  const cfg = { ...DEFAULTS, ...(raw || {}) }
  if (typeof cfg.maxHistoryMessages !== 'number' || !Number.isFinite(cfg.maxHistoryMessages) || cfg.maxHistoryMessages <= 0) {
    cfg.maxHistoryMessages = DEFAULTS.maxHistoryMessages
  }
  return cfg
}

function makeBtwId() {
  return `btw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** 取一条消息里的纯文本块（忽略 tool-call / tool-result / 图片）。 */
function textOfMessage(message) {
  const content = message && message.content
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (block && block.type === 'text' && typeof block.text === 'string' && block.text.trim() !== '') {
      parts.push(block.text.trim())
    }
  }
  return parts.join('\n')
}

/**
 * 把已完成历史压成文本 transcript。
 * 不重建成 Message 对象，避免丢 source 后触发 forAdapter 的
 * `message.source.replayState` 读取崩溃，也避免 tool-call/result 配对问题。
 */
function buildTranscript(history, maxMessages, maxChars) {
  const usable = []
  for (const message of history) {
    if (!message || (message.role !== 'user' && message.role !== 'assistant')) continue
    const text = textOfMessage(message)
    if (text === '') continue
    usable.push({ role: message.role, text })
  }
  const recent = maxMessages > 0 ? usable.slice(-maxMessages) : usable
  let transcript = recent
    .map(({ role, text }) => `${role === 'user' ? '用户' : '助手'}：${text}`)
    .join('\n\n')
  if (maxChars > 0 && transcript.length > maxChars) {
    transcript = '（更早的内容已省略）\n' + transcript.slice(-maxChars)
  }
  return transcript
}

// ── 主任务「当前这一轮」的实时进度 ────────────────────────────────────────
//
// 侧问最常见的用法是：主任务还在思考/调工具的**半途**，用户想知道「它现在在
// 干什么、卡在哪」。但 `session.deriveMessages()` 只含**已落盘**的消息，正在
// 流式生成的那一条要等 attempt 结束才会 append，于是侧问永远看不到当前思维链。
//
// agent-loop 在整段生成期间会把每个 chunk 通过 cordis 事件
// `agent/assistant-stream` 广播出来（`{ agent, frame }`，frame 有
// start/chunk/end 三种），api-session-controller 正是靠它把流式文本送到浏览器。
// 这里订阅同一个事件，按 session 攒一份「本轮进度」，侧问时随提示词一起给模型。
//
// chunk 形状见 @deepseek-ai/dsh-llm 的 BlockAssembler：
//   { type:'block-start', index, blockType } / { type:'text-delta', index, text }
//   { type:'reasoning-delta', index, text } / { type:'tool-call-delta', index, id, name?, argumentsDelta }
//   { type:'block-end', index, block } / { type:'usage' } / { type:'finish' }

/** 超过这么久没更新的进度不再当作「实时」。 */
const LIVE_TTL_MS = 5 * 60 * 1000

/** sessionId -> { turn, step, blocks, startedAt, updatedAt, endedAt } */
const liveAttempts = new Map()

function ensureBlock(entry, index, kind) {
  let block = entry.blocks[index]
  if (!block) {
    block = { kind: kind === 'tool-call' ? 'tool' : kind, text: '', name: '', args: '' }
    entry.blocks[index] = block
  }
  return block
}

/** 订阅 agent 的流式帧：start 重置、chunk 累积、end 标记结束。 */
export function observeAttemptFrame({ agent, frame } = {}) {
  const sessionId = agent && agent.session && agent.session.id
  if (typeof sessionId !== 'string' || sessionId === '' || !frame) return
  const now = Date.now()
  if (frame.type === 'start') {
    liveAttempts.set(sessionId, {
      turn: frame.turn, step: frame.step, blocks: [],
      startedAt: now, updatedAt: now, endedAt: 0,
    })
    return
  }
  const entry = liveAttempts.get(sessionId)
  if (!entry) return
  if (frame.type === 'chunk') {
    const chunk = frame.chunk
    if (!chunk || typeof chunk.index !== 'number') return
    if (chunk.type === 'block-start') {
      ensureBlock(entry, chunk.index, chunk.blockType)
    } else if (chunk.type === 'text-delta') {
      ensureBlock(entry, chunk.index, 'text').text += String(chunk.text || '')
    } else if (chunk.type === 'reasoning-delta') {
      ensureBlock(entry, chunk.index, 'reasoning').text += String(chunk.text || '')
    } else if (chunk.type === 'tool-call-delta') {
      const block = ensureBlock(entry, chunk.index, 'tool')
      if (typeof chunk.name === 'string' && chunk.name !== '') block.name = chunk.name
      block.args += String(chunk.argumentsDelta || '')
    }
    entry.updatedAt = now
    return
  }
  if (frame.type === 'end') {
    entry.endedAt = now
    entry.updatedAt = now
  }
}

function clipTail(text, max) {
  const value = String(text || '').trim()
  if (max <= 0 || value.length <= max) return value
  return '…' + value.slice(-max)
}

/** 把这一轮尚未落盘的思考/文本/工具调用拼成一段可读进度；没有就返回空串。 */
export function buildLiveProgress(agent, maxChars = 6000) {
  const sessionId = agent && agent.session && agent.session.id
  if (typeof sessionId !== 'string' || sessionId === '') return ''
  const entry = liveAttempts.get(sessionId)
  if (!entry) return ''
  const now = Date.now()
  const idle = now - Math.max(entry.updatedAt, entry.endedAt)
  if (idle > LIVE_TTL_MS) {
    liveAttempts.delete(sessionId)
    return ''
  }

  const blocks = entry.blocks.filter((block) => block && (block.text !== '' || block.args !== ''))
  const reasoning = blocks.filter((b) => b.kind === 'reasoning').map((b) => b.text).join('\n').trim()
  const said = blocks.filter((b) => b.kind === 'text').map((b) => b.text).join('').trim()
  const tools = blocks.filter((b) => b.kind === 'tool')
    .map((b) => `- ${b.name || '(工具名未知)'} ${clipTail(b.args, 400)}`)
  if (reasoning === '' && said === '' && tools.length === 0) return ''

  const status = entry.endedAt > 0
    ? '这一步刚刚结束（正文可能已并入历史，工具仍在执行时也是这个状态）'
    : '仍在生成中'
  const parts = [
    '【主任务当前这一轮：实时进度（不是最终结果，可能仍在生成）】',
    `状态：${status}｜轮次：第 ${entry.turn} 轮 / 第 ${entry.step} 步`,
  ]
  if (reasoning !== '') parts.push('思考过程（reasoning，越靠后越新）：\n' + clipTail(reasoning, 4000))
  if (said !== '') parts.push('已经写出的回答片段：\n' + clipTail(said, 2000))
  if (tools.length > 0) parts.push('本轮已发起/正在发起的工具调用：\n' + tools.join('\n'))
  return clipTail(parts.join('\n\n'), maxChars)
}

/**
 * 最近完成的工具调用摘要。
 *
 * 侧问的另一个问题「它干到哪了、遇到什么问题」落在工具上：assistant 的
 * tool-call 块与 tool 角色的结果消息都不是纯文本，原先的 transcript 会把它们
 * 整段丢掉。这里按 callId 把「调用 → 结果」配对，给出最近若干条。
 */
export function buildToolActivity(history, limit = 8, maxChars = 3000) {
  const calls = new Map()
  for (const message of history) {
    if (!message || !Array.isArray(message.content)) continue
    for (const block of message.content) {
      if (block && block.type === 'tool-call' && typeof block.id === 'string') {
        calls.set(block.id, { name: block.name || '(工具名未知)', args: block.arguments || '' })
      }
    }
  }
  const rows = []
  for (const message of history) {
    if (!message || message.role !== 'tool' || typeof message.toolCallId !== 'string') continue
    const call = calls.get(message.toolCallId)
    const output = textOfMessage(message)
    rows.push({
      name: call ? call.name : '(未知工具)',
      args: call ? call.args : '',
      output,
      isError: message.isError === true,
    })
  }
  const recent = limit > 0 ? rows.slice(-limit) : rows
  if (recent.length === 0) return ''
  const lines = recent.map((row, i) => {
    const head = `${i + 1}. ${row.name} ${clipTail(row.args, 300)}`
    const tail = row.isError
      ? `→ 失败：${clipTail(row.output, 300)}`
      : row.output === '' ? '→ （无输出）' : `→ ${clipTail(row.output, 200)}`
    return `${head}\n   ${tail}`
  })
  return clipTail('【主任务最近完成的工具调用（回答"干到哪了/遇到什么问题"时参考）】\n' + lines.join('\n'), maxChars)
}


/** 侧问推理：历史 + 最近工具调用 + 当前轮实时进度 -> 独立 llm.stream -> 返回答案全文。 */
async function runSideQuestion(ctx, cfg, agent, note, signal) {
  const selection = agent.model.current()
  if (!selection) throw new Error('当前会话未配置模型')

  const history = agent.session.deriveMessages()
  const transcript = buildTranscript(history, cfg.maxHistoryMessages, 16000)
  const toolActivity = buildToolActivity(history, 8)
  const liveProgress = buildLiveProgress(agent)
  const system = [
    cfg.systemPrompt || '',
    transcript
      ? `【已完成对话历史（到此刻为止）】\n${transcript}`
      : '',
    toolActivity,
    liveProgress,
  ].filter(Boolean).join('\n\n')

  const override = cfg.model && typeof cfg.model === 'object' ? cfg.model : null
  const provider = override && override.provider ? override.provider : selection.provider
  const model = override && override.model ? override.model : selection.model
  const reasoningEffort = override && override.reasoningEffort
    ? override.reasoningEffort
    : selection.reasoningEffort

  const request = {
    provider,
    model,
    messages: [{ role: 'user', content: [{ type: 'text', text: note }] }],
    ...(system ? { system } : {}),
    ...(reasoningEffort !== undefined ? { reasoningEffort } : {}),
    signal,
  }

  const stream = ctx.llm.stream(request)
  let answer = ''
  for await (const chunk of stream) {
    if (signal && signal.aborted) throw new Error('侧问被中断')
    if (chunk.type === 'text-delta') {
      answer += chunk.text
    } else if (chunk.type === 'finish') {
      if (chunk.reason && chunk.reason.kind === 'aborted') throw new Error('侧问被中断')
      if (chunk.reason && chunk.reason.kind === 'error') {
        const msg = chunk.reason.failure && chunk.reason.failure.message
        throw new Error(msg || '侧问失败')
      }
      break
    }
  }
  return answer
}

/**
 * 0.1.0 曾在这里用 session.append('btw/ask' | 'btw/answer', …) 往会话日志写
 * log-only 事件。但 dsh 的日志读取是 fail-closed 的：事件类型不在构建期生成的
 * KNOWN_SESSION_EVENT_TYPES 里时，信封必须带 `ignorable: true`，且类型须落在
 * `plugin:` 命名空间（只能由 @deepseek-ai/dsh-session 的 appendPluginRecord 写），
 * 否则整份日志会被拒绝解释 —— 表现为「历史加载失败：… contains event type
 * "btw/ask" … unknown to this harness and not marked ignorable」。session.append()
 * 无法设置 ignorable，而 profile 下的插件又解析不到核心包，所以这里不再写日志：
 * 侧问本体和返回值完全不受影响，只是不留审计事件。
 */
function appendLogOnly(session, type, data) {
  /* 见上：本构建下没有合规的 log-only 写入方式，故不写会话日志。 */
}

async function executeBtw(ctx, invocation, cfg) {
  const note = invocation.rawInput.trim()
  if (!note) return { kind: 'error', text: '用法：/btw <侧问内容>' }

  const session = invocation.agent.session
  const btwId = makeBtwId()
  appendLogOnly(session, 'btw/ask', { btwId, note, at: Date.now() })

  let answer
  try {
    answer = await runSideQuestion(ctx, cfg, invocation.agent, note, invocation.signal)
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    appendLogOnly(session, 'btw/answer', { btwId, answer: '', at: Date.now(), error: msg })
    return { kind: 'error', text: msg }
  }

  appendLogOnly(session, 'btw/answer', { btwId, answer, at: Date.now() })
  return { kind: 'success', text: JSON.stringify({ note, answer }) }
}

export function apply(ctx, config) {
  const cfg = normalizeConfig(config)
  // 主任务生成期间的每一帧都落在 cordis 的 `agent/assistant-stream` 上：订阅它，
  // 侧问才能看到「当前这一轮」还没落盘的思考/文本/工具调用。`global` 是必须的
  // ——事件由 agent 所在的 fiber 发出，非 global 的监听收不到跨 fiber 的调用。
  ctx.on('agent/assistant-stream', observeAttemptFrame, { global: true })
  ctx.on('agent/disposed', ({ agent } = {}) => {
    const sessionId = agent && agent.session && agent.session.id
    if (typeof sessionId === 'string') liveAttempts.delete(sessionId)
  }, { global: true })
  ctx.effect(() => () => { liveAttempts.clear() }, 'btw: live attempt tracking')

  ctx.commands.register({
    name: 'btw',
    description: '侧问：不打断主任务，另起独立小纸条问答',
    input: { hint: '<侧问内容>' },
    recordInput: false,
    handler: (invocation) => executeBtw(ctx, invocation, cfg),
  })
}
