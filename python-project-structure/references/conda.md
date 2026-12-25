# Conda 项目

## 环境选择

按目标系统检查 conda info 的平台、渠道和原生依赖。Windows 与 Ubuntu 分别创建环境，不能跨系统复用显式包清单或本机 prefix。非交互式 Bash 和 PowerShell 优先使用 conda run，避免依赖 shell 激活脚本。

已有命名环境可用 `conda run -n my_project python -c "import sys; print(sys.executable)"` 核实，替换示例环境名。按路径管理的环境使用 -p 加实际路径。不要将项目依赖装入 base。

- 有环境定义时按实际文件执行 conda env create -f environment.yml，确认名称不覆盖已有环境。已有环境仅在任务需要时更新，不默认使用 --prune。
- 新建独立环境可用 conda create -n <环境名> python=<兼容版本> pip。用 conda activate <环境名> 后执行命令，或统一使用 conda run -n <环境名>。
- Conda 负责解释器、渠道和需要其提供的原生依赖。先安装 Conda 依赖，再按项目既有方式安装 Python 包。若环境定义已安装本地项目，不重复安装。

## 安装与验证

项目确需可编辑安装时，在目标环境内选择普通安装 `python -m pip install -e .` 或下述开发安装之一。沿用现有开发依赖机制。新建并采用 dev extra 时在 [project.optional-dependencies].dev 中声明工具，开发安装用 python -m pip install -e ".[dev]"。不要同时在多个位置手工维护同一组开发依赖。

按项目需要运行 python -m pip check、ruff format --check <路径>、ruff check <路径>、python -m pytest <测试路径> 和 python <入口>。确认包来自预期源目录。

## 复现

需要可移植的直接依赖记录时可用 conda env export --from-history，并补充 pip 安装部分。需要同平台精确 Conda 包清单时用 conda list --explicit，另记 pip 包。导出时不要把原始清单直接打印到对话或提交。检查并移除本机前缀、私有源凭据和令牌。不要将跨平台声明误作精确锁文件。
