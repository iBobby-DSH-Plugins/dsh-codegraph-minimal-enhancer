# CodeGraph 代码索引

简体中文 · [English](https://github.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer/blob/main/README.en.md)

自动发现项目里的 CodeGraph 索引，在对话结束后后台同步改动。

已验证 DSH 0.3.0-rc.4 的源码、自动化检查及隔离 Web 加载，尚未在该版 Desktop 实测。

插件声明的 Node.js 版本范围 `>=22`

## 安装与使用

在 DSH Desktop 的「插件 → 添加插件 → Git 仓库」中粘贴以下地址，安装后完全退出并重新打开 DSH。

```text
https://github.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer.git
```

请单独配置提供 `codegraph_explore` 的 CodeGraph MCP 服务和 `codegraph` 命令。若 Desktop 找不到命令，将 `codegraphCommand` 设为绝对路径。

## 首次打开项目

![创建索引前的确认提示](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer/main/docs/images/init-prompt.webp)

- 已有索引时，Agent 会收到根目录和直接子目录的索引列表。无索引时隐藏探索工具。
- **确认创建会修改仓库**。插件执行 `codegraph init --yes`，将 `.codegraph` 加入 `.gitignore`，在 Git 工作区只提交该文件。可以拒绝或按项目关闭提醒。
- 更新或同步失败会出现在后台任务中。设置 `syncAfterRound: false` 可关闭自动同步。

[扫描范围、配置与排错](https://github.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer/blob/main/docs/indexing.md)

## 来源与许可

iBobby 的原创代码和文档采用 [MITNC-1.0](LICENSE)。改编自 DeepSeek Harness 的部分保留 [MIT 许可](https://github.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer/blob/main/THIRD_PARTY_NOTICES.md)。
