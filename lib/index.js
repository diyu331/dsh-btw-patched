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
 * 2. 处理器：独立 ctx.llm.stream 推理，只读已完成历史（session.deriveMessages），
 *    不碰主 Agent 的 inbox / 会话表面。
 * 3. 写入 log-only 事件 btw/ask、btw/answer（不带 surfaceOp，永不进模型表面）。
 * 4. 返回 JSON 文本 {note, answer} 给客户端弹窗（命令卡已被客户端抑制）。
 */

export const name = 'btw'
export const inject = ['commands', 'llm']

const DEFAULTS = {
  enabled: true,
  systemPrompt:
    '你是并行侧问助手。主任务不受影响，只依据给定的已完成历史简洁作答，不使用任何工具。',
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

/** 侧问推理：快照已完成历史 -> 独立 llm.stream -> 返回答案全文。 */
async function runSideQuestion(ctx, cfg, agent, note, signal) {
  const selection = agent.model.current()
  if (!selection) throw new Error('当前会话未配置模型')

  const transcript = buildTranscript(agent.session.deriveMessages(), cfg.maxHistoryMessages, 16000)
  const system = [
    cfg.systemPrompt || '',
    transcript
      ? `【已完成对话历史（只到此刻为止，之后新生成的内容你看不到）】\n${transcript}`
      : '',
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
  ctx.commands.register({
    name: 'btw',
    description: '侧问：不打断主任务，另起独立小纸条问答',
    input: { hint: '<侧问内容>' },
    recordInput: false,
    handler: (invocation) => executeBtw(ctx, invocation, cfg),
  })
}
