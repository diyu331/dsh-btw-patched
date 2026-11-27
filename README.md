# dsh-btw-lite

**主任务不停，顺便问一句。** 在 DeepSeek Harness（dsh）里用 `/btw` 开一个独立小纸条问答，答案只出现在弹窗里，不进主对话上下文。

这是 [`dsh-btw`](https://www.npmjs.com/package/dsh-btw) 0.1.0 的一个**修复分支**（不同包名、不同实现细节，请勿与 npm 上的同名包混淆）。

> 仓库名是 `dsh-btw-patched`，npm 包名是 `dsh-btw-lite`——两者可以不同；安装时用的是仓库地址 + 包内的 `package.json` 名字。

## 为什么有这个修复版

原版宿主半边用 `session.append('btw/ask' | 'btw/answer', …)` 往会话日志写 log-only 事件。dsh 读日志是 fail-closed 的：

- 事件类型不在构建期生成的 `KNOWN_SESSION_EVENT_TYPES` 里时，信封必须带 `ignorable: true`；
- 插件记录还必须落在 `plugin:` 命名空间，只能由 `@deepseek-ai/dsh-session` 的 `appendPluginRecord()` 写入（`session.append()` 没有设置 `ignorable` 的入口）；
- 否则**整份日志被拒绝解释**，表现为：

  ```
  历史加载失败：… contains event type "btw/ask" (seq N) unknown to this harness
  and not marked ignorable; refusing to interpret the log
  ```

也就是说：**每次 `/btw` 都会永久污染当时那个会话**，且装/卸插件都无法挽回（毒在日志里）。本修复版：

1. 宿主半边**不再写任何自定义会话事件**（`appendLogOnly` 置空）；
2. 侧问历史改存浏览器 `localStorage`（按会话），并提供右侧栏「侧问历史」面板；
3. 已污染的旧日志可以用 `plugin:` 前缀 + `ignorable: true` 手工修复（见 [CHANGES.md](CHANGES.md)）。

## 安装

**GitHub 直接安装（无需 npm）**

```sh
pnpm add github.com/diyu331/dsh-btw-patched#<commit>
```

在 DSHM 端侧也可以走 **设置 → 插件 → 安装插件**，粘贴：

```
https://github.com/diyu331/dsh-btw-patched
```

装完**必须重启 DSHM** 才会挂载。

> 安装前请先停用/移除原来那个 `dsh-btw`：两个插件都会注册 `/btw` 命令，同时启用会打架。

**从插件市场安装**：需要被 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 收录后才可见（GitHub-only 条目在市场里展示的是安装命令，不是一键按钮）。条目文案见 [docs/market-entry.md](docs/market-entry.md)。

## 侧问能看见什么（0.2.0 起）

主任务还在跑的时候问一句，模型拿到的上下文分成四层，按重要性从旧到新：

1. **已完成对话历史** —— `session.deriveMessages()`，只含已落盘消息；
2. **最近完成的工具调用** —— 最近 8 条 `tool-call → 结果` 配对（含失败原因），补上原来被 transcript 丢掉的工具轨迹；
3. **当前这一轮实时进度** —— 订阅 cordis 的 `agent/assistant-stream`，累积正在生成的那条消息：
   思考过程（reasoning）、已写出的正文、正在发起的工具调用及其参数；
4. 你的提问本身。

第 3 层是 0.2.0 新增的核心：主任务在「思维链 / 调工具」的半途时，侧问也能看到它**此刻在想什么**，
而不是只看到上一条已完成的消息。进度超过 5 分钟未更新会自动失效，不会让陈旧内容污染回答。

## 功能

| 功能 | 说明 |
|---|---|
| `/btw <问题>` | 独立 `ctx.llm.stream()` 推理；上下文 = 已完成历史 + 最近工具调用摘要 + **当前这一轮实时进度**（流式思考/已写出文本/正在调用的工具），不碰主 Agent 的 inbox 与会话表面 |
| 即时反馈 | 命令一开始执行就弹出「正在侧问…」并显示你的问题，答案回来再填充；180s 超时兜底 |
| 独立弹窗 | 答案只在弹窗里，主对话不追加 `user/message` / `assistant/message` |
| Markdown 渲染 | 答案按 Markdown 渲染（标题/列表/代码块/引用/表格/粗斜体/链接），与正式会话一致，不再是原始源码 |
| 与输入框同宽 | 纸条挂在输入框上方的 dock 槽里，宽度和输入框一致，随窗口缩放自动变化；收成一行时也是整条宽度 |
| 可收起 | 标题栏的收起按钮（在 × 左边，同样 26×26）把纸条收成一行：状态/答案摘要 + 展开 + 关闭；折叠状态记在本地 |
| 自动让位 | 与 TODO 列表、队列等 dock 同处一个纵向栈，按 order 自动向上堆叠，不会盖住 TODO 列表 |
| 高度自适应 | 用 ResizeObserver 量视口/座位高度：纸条顶部永远留在窗口内（≥12px），超出时正文滚动、标题与按钮始终可见；TODO 收起后自动长回去 |
| 菜单图标 | 输入 `/` 的候选列表里，`btw` 前面会带一个小鲸鱼图标，方便一眼找到 |
| 历史（本地） | 按会话存 `localStorage`，刷新/重启后仍在；弹窗里可回看 |
| 右侧栏「侧问历史」 | 一行一条（提问单行省略 + 时间），点进去看完整问答；支持返回、复制、清空 |
| 上限与配额 | 每会话 200 条 / 共 40 个会话（可在面板里调：10–2000 / 1–200）；写满时按「旧会话 → 截断长答案 → 砍半」降级并提示 |
| 导出 / 导入 | 面板「⋯」→ 导出 JSON（下载或复制到剪贴板）/ 导入合并去重 |
| 命令卡抑制 | 主对话流里不出现 `/btw` 命令记录 |

## 数据与存储

| 键 | 内容 |
|---|---|
| `dsh-btw-lite:history:v1` | `{ [sessionId]: [{ id, note, answer, error, at }] }` |
| `dsh-btw-lite:dropped:v1` | 丢弃计数（每会话 / 全局） |
| `dsh-btw-lite:config:v1` | 上限配置 `{ maxItemsPerSession, maxSessions }` |

历史**只在本机浏览器**，不跨设备，也不写进会话日志——这是刻意的设计。

## 兼容性

- `dshTarget`: `0.2.2-rc.5`（0.2.2 系列）
- 宿主半边是零 import 的 ESM；客户端半边是 `window.__ModuleLoader__.load(...)` 格式的成品 JS，仓库里不包含构建步骤，安装后即可用

## 已知限制

- 侧问与主任务共享模型并发额度，受供应商限流影响；侧问失败只影响弹窗
- 侧问拿到的是**发起瞬间**的快照：当前这一轮的思考/文本按 chunk 实时累积，但工具**执行中**的那半秒到几秒里，工具结果尚未落盘，侧问只能看到「已发起该工具调用」，看不到它的输出（下一次侧问就能看到）
- 历史只在本机；换设备/清缓存即丢失，请用「导出」备份

## 开发

```
dsh-btw-lite/
├── package.json       # 插件清单：dsh.bundle.patch / dsh.client / dshTarget
├── cordis.patch.yml   # 把宿主半边 insert 进 profile
├── lib/index.js       # 宿主：/btw 命令 + 独立 LLM 推理（不写会话日志）
├── client.js          # 客户端：弹窗 + 本地历史 + 右侧栏面板
├── locale/{zh,en}.json
├── CHANGES.md         # 相对原版 0.1.0 的全部改动与回滚说明
├── docs/market-entry.md  # 提 awesome-dsh-plugin PR 用的条目文案
└── PLAN.md            # 原版设计规划（保留作参考）
```

## 许可

MIT。原版 `dsh-btw` 0.1.0 亦为 MIT；本修复版保留同样的许可。
