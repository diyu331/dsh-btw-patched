# 提交到 awesome-dsh-plugin 用的条目文案

市场（dsh-market）的插件列表来自精选仓库
[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)，
收录 = 去那边提 PR 加一条（在合并后通常一天内生效）。

## PR 里加的那一行

英文（列表主体是英文）：

```markdown
- [diyu331/dsh-btw-patched](https://github.com/diyu331/dsh-btw-patched) - Side questions (/btw) in a standalone popup with a per-session local history and a right-sidebar log book: the popup opens as soon as the question is submitted, history survives reloads, and the plugin never writes custom session events, so a session can no longer fail to load after use.
```

如果放在中文列表（README.zh.md 若同步）可以用：

```markdown
- [diyu331/dsh-btw-patched](https://github.com/diyu331/dsh-btw-patched) - `/btw` 侧问独立弹窗 + 按会话的本地历史 + 右侧栏侧问记录面板；提交即弹窗显示进度，历史刷新后仍在，且**不写任何自定义会话事件**，不会再出现「历史加载失败」。
```

## 建议分类

- **Sessions & Messages**（会话与消息）—— 最贴合：它是会话里的侧问与历史
- 备选：**UI Enhancements**（因为它重在弹窗 + 右侧栏面板）

## 提 PR 前的自检（对方会按源码核对）

- [ ] 仓库根就是包根：`package.json` 在根，`lib/index.js`、`client.js`、`cordis.patch.yml` 都已提交
- [ ] `package.json` 有 `dsh.bundle.patch` 与 `dsh.client`，`name` 为 `dsh-btw-lite`
- [ ] **没有构建步骤**（端侧安装不跑 build），仓库里是可直接加载的成品
- [ ] `.gitignore` 没有排除 `lib/` 或 `client.js`
- [ ] 公开仓库、有 LICENSE、有 README 说明安装与限制
- [ ] 描述与实现一致（这次请保留「修复了会话日志污染」这句，评审会验证）
- [ ] 单行描述不超过一屏，不夸大功能数量

## 如果先发 npm（可选，能让市场变成一键安装）

```sh
npm publish --access public
```

发布前把 `package.json` 的 `repository` / `homepage` 换成你的仓库地址（当前未填，避免占位符进产物）。
收录时条目会带上 npm 版本，市场就能一键装 + 一键更新。
