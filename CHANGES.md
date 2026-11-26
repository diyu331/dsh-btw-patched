# dsh-btw-lite — 相对原版 dsh-btw 0.1.0 的改动

本仓库是 `dsh-btw@0.1.0`（非 npm 上同名包）的修复分支，包名改为 `dsh-btw-lite`。

## 版本

- `0.1.1`：停止写会话日志、本地历史、右侧栏面板、上限/配额/导出
- `0.1.2`：答案按 Markdown 渲染（弹层与侧栏详情），与正式会话一致；不再显示原始 Markdown 源码
- `0.1.3`：弹层可拖动（位置持久化、边界收敛）、可缩成一行并可还原；`/` 菜单里 `btw` 行前补小鲸鱼图标
- `0.1.4`：去掉拖动；弹层改挂 `conversation.input.dock`，宽度与输入框一致并随窗口变化；收起/展开按钮移到 × 左边、与 × 同尺寸；与 TODO/队列 dock 自动堆叠
- `0.1.5`：纵向自适应——按视口与 composer seat 实测高度压缩弹层，顶部不再被 TODO 顶出窗口；正文内部滚动，头部/按钮始终可见，空间恢复后自动长回

## 一、根因

原版宿主半边用 `session.append('btw/ask' | 'btw/answer', …)` 往会话日志写 log-only 事件。但 dsh 的会话日志读取是 fail-closed 的：

- 事件类型不在构建期生成的 `KNOWN_SESSION_EVENT_TYPES` 里时，信封必须带 `ignorable: true`；
- 插件记录还必须落在 `plugin:` 命名空间，只能由 `@deepseek-ai/dsh-session` 的
  `appendPluginRecord()` 写入（`session.append()` 没有设置 `ignorable` 的入口）；
- 否则**整份日志被拒绝解释**，表现为
  `历史加载失败：… contains event type "btw/ask" (seq N) unknown to this harness and not marked ignorable`。

结论：**每次 `/btw` 都会永久污染当时那个会话**，装/卸插件都无法挽回（毒在日志里）。

## 二、改动

### `lib/index.js`（宿主半边）

- `appendLogOnly()` 改为空实现 + 注释说明原因。
- `/btw` 的问答与返回值完全不变；只是不再往会话日志写审计事件。

### `client.js`（浏览器半边，整份重写）

1. 包内标识从 `dsh-btw` 改为 `dsh-btw-lite`（模块 id、`name`、侧栏 tab id、样式标记）
2. **历史落 localStorage**（按会话）
   - 键：`dsh-btw-lite:history:v1`、`dsh-btw-lite:dropped:v1`、`dsh-btw-lite:config:v1`
   - 刷新/重启后仍在；监听 `storage` 事件，多标签页同步
3. **右侧栏「侧问历史」面板**：一行一条（提问单行省略 + 时间），点进去看完整问答，
   支持返回 / 复制 / 清空；跟随会话切换
4. **弹层美化**：圆角卡片、鲸鱼徽标、提问块、等待骨架、复制答案、进场动画，全部走 `--dsw-*` token
5. **即时反馈**：监听转录里的 `/btw` 命令节点（`outcome === null`）立刻弹「正在侧问…」并显示问题；
   `command/executed` 回来填充答案；命令节点已结算但本页没收到 ack 时从节点兜底；180s 超时提示
6. **上限与配额策略**
   - 默认每会话 200 条、共 40 个会话；可调范围 10–2000 / 1–200
   - 单会话满 → 丢最旧记录并计数（面板显示「已丢 N 条」）
   - 会话数满 → 丢最久没写过侧问的整个会话并计数
   - localStorage 配额不足 → 丢最旧会话 → 长答案截断到 8000 字符 → 当前会话砍半 → 最后才「只保留内存」并红色提示
   - 改上限立即按新值回收
7. **导出 / 导入**：面板「⋯」→ 导出 `dsh-btw-history-<时间>.json`（下载不可用时复制到剪贴板）/ 导入合并去重

### 元数据

- `package.json`：改名 `dsh-btw-lite`、版本 `0.1.1`、**删除 `peerDependencies`**（插件零 import，
  peer 只会在安装时制造解析风险）、补 `keywords`
- `cordis.patch.yml`：`id` / `name` 改为 `dsh-btw-lite`
- 新增 `LICENSE`（MIT）、`.gitignore`、`docs/market-entry.md`

## 三、已经污染过的旧日志怎么修

把日志里的 `btw/ask`、`btw/answer` 事件改成 `plugin:btw/ask`、`plugin:btw/answer` 并补
`"ignorable": true`，其余字段（`seq`、`time`、`data`、事件数、顺序）一律不动，然后按 dsh 的物理格式
重新压成「header 帧 + 事件帧」。

日志路径（DSHM）：

```
<DSH_HOME>/sessions/--<workspace 编码>--/<sessionId>/session.v4.jsonl.zstd
```

务必**先备份**，并在 dsh 完全退出时操作。

## 四、回滚

- 原版浏览器 bundle 备份：`client.original-0.1.0.js.bak`（不入库，本机保留）
- 想回到 0.1.0 行为：`cp client.original-0.1.0.js.bak client.js`，并把 `lib/index.js` 的
  `appendLogOnly` 恢复成 `session.append(type, data)`
  ——**注意：恢复后每次 `/btw` 会继续污染会话日志**。
