# CodeGraph Index

[简体中文](README.md) · English

Discover CodeGraph indexes in a project and sync changes in the background after each turn.

DSH 0.3.0-rc.4 verified by source review, automated checks and isolated Web loading. Desktop testing on this version is pending.

Plugin Node.js range `>=22`

## Install and use

In DSH Desktop, open Plugins → Add plugin → Git repository and paste this URL. Quit and reopen DSH after installation.

```text
https://github.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer.git
```

Set up the CodeGraph MCP server providing `codegraph_explore` and the `codegraph` CLI separately. If Desktop cannot find the command, set `codegraphCommand` to its absolute path.

## Opening a project

![Confirmation before creating an index](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer/main/docs/images/init-prompt.webp)

- The agent receives a list of indexes at the root and in immediate subdirectories. Without an index the exploration tool is hidden.
- **Approving initialization changes the repository.** The plugin runs `codegraph init --yes`, adds `.codegraph` to `.gitignore` and commits only that file in a Git worktree. Decline or mute the prompt per project.
- Updates and failures appear in background tasks. Set `syncAfterRound: false` to disable automatic sync.

[Discovery, configuration and troubleshooting (Chinese)](https://github.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer/blob/main/docs/indexing.md)

## Sources and licensing

Original code and documentation by iBobby use [MITNC-1.0](LICENSE). Material adapted from DeepSeek Harness retains its [MIT license](https://github.com/iBobby-DSH-Plugins/dsh-codegraph-minimal-enhancer/blob/main/THIRD_PARTY_NOTICES.md).
