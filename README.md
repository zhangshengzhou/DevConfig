# Skills

个人 Codex 技能。Windows 与 Ubuntu 各自克隆一份仓库，通过目录链接使用本地源码。

| 技能 | 用途 |
| --- | --- |
| [python-project-structure](python-project-structure/SKILL.md) | Python 项目结构、uv 与 Conda |
| [project-maintenance](project-maintenance/SKILL.md) | 项目审计、测试产物、文档导航 |
| [github-flow](github-flow/SKILL.md) | 当前分支开发、提交、推送与合并 |
| [feishu-markdown](feishu-markdown/SKILL.md) | 飞书文档排版 |

## Windows PowerShell

```powershell
git clone https://github.com/zhangshengzhou/Skills.git F:\AgentProject\Skills
Set-Location F:\AgentProject\Skills
.\scripts\install.ps1
```

## Ubuntu Bash

```bash
git clone https://github.com/zhangshengzhou/Skills.git "$HOME/Skills"
cd "$HOME/Skills"
bash scripts/install.sh
```

已有仓库时跳过克隆。安装目标默认为用户主目录下的 .codex/skills，设置 CODEX_HOME 后使用其 skills 子目录。Windows 使用目录联接，Ubuntu 使用符号链接。重复安装会保留正确链接，遇到同名冲突会跳过并返回失败。先比对并备份冲突目录，移出技能搜索路径后再运行。不要删除链接目标内的源码。仓库路径需保持稳定。

## 验证与同步

在装有 PyYAML 的 Python 3 环境运行 `python scripts/validate.py`，Ubuntu 可用 `python3`。安装脚本无需 Python。新增技能时更新 scripts/skills.txt 和本页索引，在各设备重新运行安装脚本。

日常在仓库根目录执行 `git status` 和 `git diff`，检查改动后按路径暂存、提交并推送。另一台设备在工作树干净时执行 `git pull --ff-only`。有分叉时先核对两边提交。已有链接直接指向更新后的内容，新会话中检查技能是否可用。
