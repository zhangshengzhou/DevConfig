# uv 项目

在实际项目或工作区成员的正确目录执行。先检查共享锁文件位置、Python 约束、依赖组、extras 和索引。使用项目命令管理环境，避免在 uv 管理的环境中临时混装依赖。

## 共享预检

新建项目选址时先考虑缓存所在文件系统。初始化后，在目标项目目录、实际执行命令的同一环境内，首次 uv add、uv sync 或可能安装依赖的 uv run 前完成以下检查。排查既有环境时仅检查，不触发同步。

1. 运行 uv cache dir 确认实际缓存位置。检查 UV_CACHE_DIR、UV_LINK_MODE、UV_NO_CACHE、UV_PROJECT_ENVIRONMENT、相关用户与项目配置及命令行覆盖。核对工作区根目录和实际环境路径，不假定当前目录下的 .venv。保留环境隔离，复用用户级持久缓存，避免每个项目各建缓存或默认禁用缓存。
2. 按实际运行系统检查缓存与目标环境的文件系统、挂载边界和权限。目标尚未创建时先检查最近存在的父目录，安装后复核。WSL 内先确认调用 Linux 版 uv，避免混用 Windows 的 uv.exe。Linux 主目录和 /mnt 下的 Windows 盘可能跨文件系统。
3. 保留显式设置。未设置时优先沿用当前 uv 的平台默认值，参考本机 uv sync --help 与对应版本说明。Windows 通常使用 hardlink。Ubuntu 可用 clone（写时复制）或 hardlink，具体依版本和文件系统而定，不把 Windows 配置强加给 Linux。Ubuntu 缓存通常位于 XDG_CACHE_HOME/uv 或 ~/.cache/uv，以 uv cache dir 为准。
4. 用户明确要求硬链接时，先确认同一文件系统、挂载边界和权限允许。可对单次同步使用 uv sync --locked --link-mode hardlink（已有有效锁时）。跨文件系统时可在允许范围内选择同文件系统的环境，或接受复制并说明影响。不要擅自改全局设置、移动环境、清空缓存或提交本机路径。

## 创建与依赖变更

- 新建应用使用 uv init --app my_project，需安装 src 包的应用可使用 uv init --app --package my_project，库使用 uv init --lib my_project。不要在已有项目重复初始化。若目标只需整理文件，避免隐式初始化 Git 或把项目加入无关的父工作区。
- 按需要使用 uv python install 和 uv python pin。固定解释器需满足 requires-python，沿用既有 .python-version 策略。
- 运行依赖用 uv add <包名>，开发工具用 uv add --dev ruff pytest，发布的可选依赖用 uv add --optional <特性名> <包名>。开发工具通常进入 [dependency-groups].dev。
- 由 uv 维护 uv.lock，按项目约定纳入版本控制，禁止手工编辑。检查清单和锁文件差异，避免无关升级。

## 验证

只读排查时直接检查现有文件。`--locked` 限制锁文件变化，不能阻止环境同步。需同步且锁文件应保持不变时执行 uv sync --locked，沿用项目需要的组和 extras。同步可能移除未声明的包，先确认目标环境。锁不一致时查明原因，仅在依赖变更范围内更新。

验证时保持同步步骤使用的组、extras 与目标环境一致。已同步后可用 `uv run --no-sync` 加实际检查命令，例如 `uv run --no-sync python -m pytest tests`。按需运行 Ruff 格式检查、静态检查及项目入口。若必须避免同步，使用已确认的环境解释器直接执行。不要为了运行示例安装无关工具。

## 安装后验证共享

- 查安装警告和回退提示。对普通第三方包抽查相同版本、来源、平台、ABI 和构建的不可变文件。不要直接编辑共享包文件。
- Windows 用 fsutil hardlink list "文件完整路径"。Ubuntu 用 stat -Lc '%d:%i %h %n' -- "$file_a" "$file_b" 比较两个实际样本的设备号和 inode。跨平台可用 os.path.samefile。排除符号链接别名后，两个独立目录项的文件标识相同才证明硬链接。分别核实缓存与环境、环境与另一环境的关系。
- clone 模式下不同 inode 仍可能共享底层数据块。需要证明时使用适配文件系统的共享区段工具，缺少证据则标为未验证。链接数、哈希或配置值都不能单独证明实际节省量。
- 汇报缓存路径、目标环境、配置模式和实测证据。区分已验证共享、明确回退和未验证。无样本时不额外安装依赖。设置不会改写旧文件，重复下载另需日志佐证。
