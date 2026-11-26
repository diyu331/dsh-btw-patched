# /btw 侧问插件规划（DSH 版）

## 一、目标语义（对齐 Claude Code 的 /btw）

| Claude Code /btw 特点 | 本插件对应实现 |
|---|---|
| 主任务继续跑，不中断 | 侧问走**独立的 LLM 调用**，完全不碰主 Agent 的 inbox / 会话表面 |
| 问答是独立弹窗「小纸条」，不写入主对话上下文 | 答案渲染在客户端**悬浮弹窗**；主会话**不追加**任何 `user/message` / `assistant/message` |
| 只能读「已经完成的历史内容」，看不到正在生成的那一段 | 用 `session.deriveMessages()` 取**已提交表面**；在飞的部分本就没进表面，天然被排除 |
| 输入框直接输入 `/` 会弹出 `/btw`，选中后在后面接着写内容，发送即可 | 注册带 `input.hint` 的 Host 命令，斜杠管线自动「认领」`/btw ` 令牌，用户在后面打字，提交即回传 Host |

## 二、决策汇总（已敲定）

| 项目 | 决策 | 说明 |
|---|---|---|
| 插件名 | `dsh-btw` |  |
| 弹窗位置 | `conversation.input.overlay` | 输入框上方悬浮、随会话作用域 |
| 答案展示 | **流式** | 弹窗先「思考中」，答案边生成边逐字出现 |
| 侧问工具 | **不使用工具** | 纯问答，零副作用 |
| 主流程命令卡 | **完全抑制** | 主对话流看不到 `/btw` 痕迹 |
| 历史持久化 | **log-only 会话事件** | `btw/ask`、`btw/answer`，随会话持久化、不进模型表面 |
| 历史回看 | **弹窗内历史列表** | 宿主暴露 `btw.list(sessionId)` |
| 「思考中」视觉 | **自包含复刻** | 鲸鱼 SVG 图标 + 脉冲动画「深度求索中」，不依赖 chat 包内部组件/资源 |

## 三、总体架构

```
dsh-btw/
├── package.json          # dsh.bundle.patch / dsh.client / dsh.install / dshTarget
├── cordis.patch.yml      # 把宿主半边 insert 进 profile
├── lib/
│   └── index.js          # 宿主：/btw 命令 + BtwService(流式远程) + 配置
├── client.js             # 客户端：小纸条弹窗 + 历史列表 + 抑制命令卡 + 消费流
├── locale/
│   ├── zh.json
│   └── en.json
├── README.md
└── PLAN.md               # 本文档
```

打包范式照 `dsh-purge`：一个包同时携带宿主半边（`lib/index.js`，`{ name, inject, apply }`）与客户端半边（`client.js`，经 `dsh.client` 声明）。

## 四、宿主半边设计（`lib/index.js`）

### 4.1 导出与注入

```js
export const name = 'btw'
export const inject = ['commands', 'llm', 'agents']
```

### 4.2 注册命令（走 DSH 斜杠管线）

```js
ctx.commands.register({
  definitionId: CommandDefinitionId('@deepseek-ai/dsh-btw'),
  name: 'btw',
  description: '侧问：不打断主任务，另起独立小纸条问答',
  input: { hint: '<侧问内容>' },
  recordInput: false,
  handler: invocation => executeBtw(ctx, invocation),
})
```

斜杠管线会自动把 `/btw` 合成到 `/` 菜单，带 `input.hint` 的命令进入「认领」态——`/btw ` 作为 chip 留在输入框，用户在后面写内容，回车后 `command.execute('/btw <内容>')` 触发 Host handler，`rawInput` 就是小纸条正文。

### 4.3 命令处理器 `executeBtw`

- `note = rawInput.trim()`；空则返回 `{ kind:'error', text:'用法：/btw <侧问内容>' }`。
- 生成 `btwId`，向当前会话追加 **log-only** 事件 `btw/ask`：`{ btwId, note, at }`（不带 `surfaceOp`，永不进入模型可见表面）。
- 返回 `{ kind:'success', text: note }`——`text` 作为**回传载体**给客户端弹窗（命令卡已抑制，不会显示）；同时记入 log-only 的 `command/done`，不污染模型上下文。

### 4.4 `BtwService`（TypertRemoteService，名 `btw`）

两个远程方法：

```js
@Remote({ mode: 'stream' })
async *ask(sessionId, note, signal) { /* 快照历史 → 侧问请求 → 流式产出 */ }

@Remote
list(sessionId) { /* 扫描本会话 btw/ask + btw/answer，返回历史记录 */ }
```

### 4.5 侧问推理核心 `runSideQuestion`

1. 解析目标 agent：`ctx.agents.get(sessionId)`；取 `agent.model.current()` 作为侧问模型（与主任务同模型，可配置覆盖）。
2. **快照已完成历史**：`const history = agent.session.deriveMessages()`。
3. 构造侧问请求：
   - `system`：专用侧问提示词（「你是并行侧问，主任务不受影响；只依据给定历史简洁作答；不使用工具」）。
   - `messages`：`history`（按 `maxHistoryMessages` 截尾；`includeSystemPrompt` 决定是否带主系统提示）+ 把 `note` 作为最后一条 user 消息。
   - `tools`：**不传**。
   - `purpose: 'btw'`。
4. `ctx.llm.stream(request)`（独立 `AbortController`，绑定 `signal`）流式累加答案，`text-delta` 增量向客户端回传。
5. 完成时追加 **log-only** 事件 `btw/answer`：`{ btwId, answer, at }`。
6. **绝不** `agent.followup/steer/inject`，**绝不** `session.append` 任何表面消息。

### 4.6 配置（`Config`，schemastery）

```yaml
enabled: true
systemPrompt: "（侧问专用提示词，可改）"
maxHistoryMessages: 40        # 侧问可见的已完成历史条数上限
includeSystemPrompt: false    # 侧问是否带主系统提示
model: null                   # 可选 { provider, model } 覆盖；默认跟随主任务
popup:
  id: btw-popup
  order: 60
command:
  hint: '<侧问内容>'
  description: '侧问：不打断主任务，另起独立小纸条问答'
```

## 五、客户端半边设计（`client.js`）

### 5.1 导出与注入

```js
inject = ['slots', 'locale', 'remote.btw', 'sessions']
```

### 5.2 挂小纸条弹窗

```js
ctx.slots.inject('conversation.input.overlay', () =>
  ctx.slots.register({ name: 'conversation.input.overlay', id: 'btw-popup', order: 60 },
    (props) => h(BtwPopup, props)))
```

弹窗组件按 sessionId 存状态，含：当前问答（note + 流式 answer）、历史列表、关闭按钮。

### 5.3 触发与流式消费

监听客户端本地 `command/executed` 事件，`name === 'btw'` 时：
- 取 `result.text` 作为 note，打开弹窗并置「思考中」；
- 调 `ctx.remote.btw.ask(sessionId, note, signal)`，把 `delta` 增量实时写入弹窗，`done` 收尾，`error` 展示。

### 5.4 历史列表

弹窗内「历史」入口调 `ctx.remote.btw.list(sessionId)`，展示本会话所有侧问的问+答。

### 5.5 完全抑制命令卡

注册键控槽位 `conversation.chat.commandview`，`key='btw'`，渲染空片段，主对话流里不出现该命令行。

### 5.6 「思考中」视觉（自包含复刻）

DSH 主运行态用的是 `RunningStatus`（鲸鱼 logo + 「深度求索中」），但该组件未导出且依赖 chat 包内部资源，**不直接复用**。

改为在插件内自包含复刻：
- 鲸鱼图标：复制 `RunningWhaleTail.tsx` 里的 SVG `path` 字符串，做成静态鲸鱼图标（零资源依赖）。
- 「深度求索中」文字：插件自己的 locale 字符串，配一段 CSS shimmer/脉冲动画，视觉与 DSH 主运行态同款观感。

## 六、四条核心要求的实现映射

| 要求 | 机制 |
|---|---|
| 主任务继续跑，不中断 | 侧问是一次独立 `ctx.llm.stream()`，与主 Agent 驱动循环、inbox、表面完全隔离；命令 RPC 也独立于 agent loop。 |
| 独立弹窗，不写入主对话上下文 | 答案只渲染在 `conversation.input.overlay` 弹窗；主会话不追加任何 `user/message`/`assistant/message`；命令事件为 log-only。 |
| 只能读已完成历史，看不到在飞那段 | 用 `session.deriveMessages()` 取**已提交表面**；在飞的 assistant 文本经 `agent/assistant-stream` 帧推送、步骤结束才落表面，取快照时天然取不到。 |
| `/` 弹出 `/btw`，选中后写内容发送 | 注册带 `input.hint` 的 Host 命令，斜杠管线自动认领 `/btw ` 令牌，用户在后面写小纸条正文，回车即送 Host。 |

## 七、事件声明（宿主）

在 `lib/index.js` 中通过类型扩展声明两个 log-only 会话事件（不带 `surfaceOp`）：

```
'btw/ask':    { btwId: string; note: string; at: number }
'btw/answer': { btwId: string; answer: string; at: number }
```

这些事件随会话持久化，历史为「本会话内」；跨会话全局历史不在本期范围。

## 八、风险与边界

- **`command/executed` 监听上下文**：需确认客户端插件与 `CommandUiRuntime` 同处客户端根上下文；实施时先验证，必要时改用会话投影兜底。
- **并发限流**：侧问与主任务同模型并发，受供应商限流影响；侧问失败只影响弹窗（展示错误），不影响主任务。
- **快照时点**：侧问看到的是**提交瞬间**的已完成历史，之后主任务新生成的内容侧问看不到（符合「只能读已完成」语义）。
- **思考中视觉**：自包含复刻，不依赖官方 chat 包内部组件/资源，官方包升级不受影响。

## 九、安装与验证

- 按 DSHM 端侧插件安装通道打包安装；`cordis.patch.yml` 把宿主半边 insert 进 profile，`dsh.client` 声明客户端半边。
- 验证清单：
  1. 主任务运行中发 `/btw`，主任务**不中断、上下文无追加**；
  2. 弹窗独立出现，答案**只在弹窗**且流式显示；
  3. 弹窗「思考中」显示鲸鱼图标 + 「深度求索中」动画；
  4. 侧问能引用**已生成完**的内容；问「正在写的这段」拿不到在飞文本；
  5. 关闭弹窗后主会话表面无残留；主流程看不到 `/btw` 命令卡；
  6. 弹窗历史列表能回看本会话所有侧问。

## 十、实施里程碑（TODO）

1. [ ] 建插件骨架（package.json、cordis.patch.yml）
2. [ ] 实现宿主半边 lib/index.js（/btw 命令 + BtwService 流式远程 + 配置）
3. [ ] 实现客户端半边 client.js（小纸条弹窗 + 历史 + 抑制命令卡 + 复刻思考中视觉）
4. [ ] 编写 locale 与 README
5. [ ] 打包安装并验证
