# repo2agent

[English](./README.md) | [简体中文](./README.zh-CN.md)

<!-- repo2agent:score:start -->
![Agent Ready Score](https://img.shields.io/badge/agent_ready-100%2F100-brightgreen)
<!-- repo2agent:score:end -->

> 5 秒内，让任意仓库变成 agent-ready。

自动生成 `CLAUDE.md`、`AGENTS.md`、Copilot 指令、架构摘要，以及可直接贴进 README 的 Agent Ready Score 徽章。

`repo2agent` 会扫描你的仓库，并自动生成这些通常需要手写的上下文文件：

- `CLAUDE.md`
- `AGENTS.md`
- `.github/copilot-instructions.md`
- `docs/ARCHITECTURE.md`
- `.ai/manifest.json`
- `.ai/score.json`
- `.ai/README_BADGE.md`

它适合当前最热的一个明确需求：让 Claude Code、Codex、Copilot 这类编程 Agent 在进入仓库后，立刻理解项目结构、常用命令和协作约束，而不是反复猜测。

## 快速开始

```bash
git clone https://github.com/your-name/repo2agent.git
cd repo2agent
node ./src/cli.js init .
```

只打印不写入：

```bash
node ./src/cli.js init . --print
```

自动把 score badge 写进根目录 README：

```bash
node ./src/cli.js score . --write-readme
```

## 核心能力

- 自动识别语言、框架、包管理器、常用命令和关键目录
- 生成统一格式的 Agent 上下文文件
- 计算 agent-ready 分数并输出 README badge
- 不依赖 API Key
- 仅使用 Node.js 内置模块

## 传播卖点

- 痛点一句话能讲清楚
- 演示效果可以直接截图或录屏
- 与 AI coding agent、MCP、开发者工作流热点高度重合

详细的冷启动方案见 [LAUNCH_WEEK.md](/Users/dekun/mine/projects/repo2agent/LAUNCH_WEEK.md)。
