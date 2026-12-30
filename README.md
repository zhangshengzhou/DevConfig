# DevConfig

[skills/](skills/) 收录五个 Codex 技能，涵盖 Python 项目搭建、项目维护、Git 协作、飞书文档排版和 ROS 2 工程开发与排障。

[第三方技能下载](third-party-skills/README.md) 收录科研、PowerPoint、Visio 和飞书等 47 个技能的上游链接。下方安装脚本只安装本仓库的五个个人技能。

## 技能与用法

安装后，在 Codex 中输入技能名和任务描述即可。点击技能名可查看完整规则。

| 技能 | 示例指令 |
| --- | --- |
| [python-project-structure](skills/python-project-structure/SKILL.md) | `$python-project-structure 用 uv 创建一个带测试的 Python 包` |
| [project-maintenance](skills/project-maintenance/SKILL.md) | `$project-maintenance 只读检查项目的磁盘占用，列出可清理的候选文件` |
| [github-flow](skills/github-flow/SKILL.md) | `$github-flow 检查当前分支和暂存区，概括本次提交将包含的改动` |
| [feishu-markdown](skills/feishu-markdown/SKILL.md) | `$feishu-markdown 把实验记录整理成适合粘贴到飞书的 Markdown，保留公式和单位` |
| [ros2-workspace](skills/ros2-workspace/SKILL.md) | `$ros2-workspace 只读检查当前工作空间的包依赖和启动配置` |

这些技能包含作者的个人约定。例如，Python 技能为新项目预设了作者和开源许可证，Git 技能默认沿用当前分支。使用前可按自己的项目明确指定作者、许可证、环境工具和分支策略。

## 全局配置

[codex/](codex/) 和 [clash-verge/](clash-verge/) 保存手动更新的配置副本。技能安装脚本不会应用这些文件。恢复前请备份已有配置。

- Codex 个人指令见 [AGENTS.md](codex/AGENTS.md)，可复制到 `~/.codex/AGENTS.md`。
- Clash Verge 的[全局扩展脚本](clash-verge/Script.js)和[全局扩展配置](clash-verge/Merge.yaml)分别粘贴到对应编辑器。脚本需要订阅提供内联节点，默认国内直连，其余流量走默认代理，具体例外见脚本。订阅需自行添加。

## 安装

准备好 Git 和 Codex。在希望存放仓库的目录中运行对应命令。安装脚本会为 [技能清单](skills/scripts/skills.txt) 中的每个目录创建链接，无需 Python。已有本地仓库时，直接进入仓库根目录运行安装脚本。

### Windows · PowerShell

```powershell
git clone https://github.com/zhangshengzhou/DevConfig.git
Set-Location .\DevConfig
.\skills\scripts\install.ps1
```

### Ubuntu · Bash

```bash
git clone https://github.com/zhangshengzhou/DevConfig.git
cd DevConfig
bash skills/scripts/install.sh
```

默认安装到 `~/.codex/skills/personal/`。设置了 `CODEX_HOME` 时，默认安装到 `$CODEX_HOME/skills/personal/`。如需指定完整的安装目录，使用 PowerShell 的 `-SkillsDir` 参数或 Bash 的第一个位置参数。Windows 使用目录联接，Ubuntu 使用符号链接。请保留仓库所在目录，移动仓库会导致链接失效。

**同名冲突**：脚本保留正确链接，跳过已有的同名文件或目录，并返回非零退出码。请先比较内容、备份本地修改，再将冲突项移出技能目录并重新安装。安装后可在新的 Codex 会话中尝试上表中的指令。

## 更新与校验

在仓库根目录检查本地修改。工作树干净时可直接拉取更新。

```bash
git status --short
git pull --ff-only
```

从旧版迁移时，请先检查 `skills/` 顶层的同名链接。确认目标指向本仓库的对应技能后，仅移除旧链接，保留源目录，再运行新版安装脚本，避免重复加载。此后已有链接会指向更新后的内容。若清单新增了技能，请重新运行安装脚本。若本地和远端历史已分叉，先检查双方提交。

可选校验需要 Python 3 和 [PyYAML](https://pypi.org/project/PyYAML/)。在已安装 PyYAML 的环境中运行 `python skills/scripts/validate.py`，Ubuntu 可用 `python3 skills/scripts/validate.py`。脚本会检查技能清单、元数据、调用名称和本地参考链接。

## 许可证

本仓库采用 [Apache License 2.0](LICENSE)。[查看 Apache 官方许可文本](https://www.apache.org/licenses/LICENSE-2.0.txt)。
