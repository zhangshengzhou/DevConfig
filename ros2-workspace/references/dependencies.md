# 依赖管理与资源安装

## 先确定谁提供依赖

| 依赖 | 声明位置 | 检查点 |
| --- | --- | --- |
| ROS 包、系统库、系统工具 | 使用方 package.xml 和相应构建规则 | rosdep 键、目标平台、构建与运行阶段 |
| 工作空间共用的 Python 第三方库 | 项目既有环境清单，新项目优先根 pyproject.toml 与 uv.lock | 实际节点解释器、锁定版本和发布方式 |
| 包独立发布所需的依赖 | 包自身的发布元数据及 ROS 清单 | 脱离开发工作空间后仍可安装和导入 |
| 外部 SDK、原生二进制、模型 | 对应构建或部署入口、来源记录 | 版本、目标架构、许可、校验和运行期查找路径 |

确认同一依赖由谁安装，避免多个工具竞争覆盖。工作空间锁文件不能替代发布包的依赖声明。rclpy、标准消息和本地生成的接口通常由 ROS 环境提供，不重复从普通 Python 包索引安装。

## 清单、构建和安装保持一致

- 以 package.xml 的包名和构建类型为准。构建工具用 buildtool_depend，区分 build_depend、build_export_depend、exec_depend 和 test_depend。构建、导出及运行都依赖时可用 depend，避免与同名分项重复。仅在 launch 中调用的包也要声明运行依赖。
- ament_cmake 对照 find_package、目标实际使用的头文件与库、链接规则、安装目标和导出依赖。安装 ROS 节点到 lib/包名。公共库检查下游能否通过安装前缀找到头文件和目标。ament_package() 通常放在末尾。
- ament_python 对照 setup.py、setup.cfg、包资源标记、package.xml 和 console_scripts。核对入口指向实际模块函数，脚本安装位置可由 ros2 run 找到。通过 data_files 安装资源索引、清单、launch 和 config，保留需要的子目录层级。混合包按实际后端验证 Python 模块和原生库。
- 只安装存在且需要部署的目录。例如在同时包含 launch 与 config 的 CMake 包中使用下列规则。只有启动文件的组合包删去 config 项。

```cmake
install(DIRECTORY launch config DESTINATION share/${PROJECT_NAME})
```

从安装后的包共享目录解析资源，避免依赖开发机绝对路径或当前工作目录。检查普通安装与部署所需文件，软链接构建可能掩盖缺失的资源或过期的绑定。

## Python 环境

已有项目先查 README、CI、锁文件、运行脚本和实际解释器。沿用 uv、Conda、系统包或容器的责任划分。只改 ROS 结构无需同步环境。新项目有共用第三方依赖且无工具偏好时，优先在工作空间根使用 uv。纯 C++ 或仅依赖 ROS 自带 Python 模块时可省略。

当根目录只管理依赖，各功能包由 colcon 构建时，可在已有项目元数据中设置下项。需要构建根 Python 包时不要套用。

```toml
[tool.uv]
package = false
```

使用系统 ROS 二进制包时先确认匹配的 Python 版本及路径。以下 Bash 示例仅适用于已确认使用系统 Python、确需访问系统包且尚无目标环境的 Linux 新项目。先加载目标 ROS 环境，确认 uv 环境路径及缓存设置。系统可见包需要单独记录，锁文件无法完整复现它们。

```bash
uv venv --python /usr/bin/python3 --system-site-packages .venv
touch .venv/COLCON_IGNORE
```

按需用 `uv add` 添加运行库、`uv add --dev` 添加开发工具。由 uv 生成并维护 uv.lock，复查差异和无关升级。已有有效锁且任务需要同步时可用 `uv sync --locked`，它仍会改变环境。只读时直接检查现有解释器和文件。不要默认迁移缓存、重建环境或修改全局设置。

对照实际节点启动器的解释器、colcon 入口、CMake 选择的 Python 和虚拟环境。激活环境后仍需从安装入口验证 ROS 绑定、生成接口和第三方库能被同一节点加载。跨平台按目标环境重建，避免直接复制虚拟环境。

## 首次构建

优先使用项目已有命令。以下 Bash 示例适用于已加载目标 ROS 环境、使用 src 布局及 colcon 的工作空间。先按需检查系统依赖，只有任务包含依赖安装时才运行 rosdep install。

```bash
rosdep check --from-paths src --ignore-src
# 缺少依赖且需要安装时执行
rosdep install --from-paths src --ignore-src
colcon build --base-paths src --symlink-install
source install/setup.bash
```

不要将整段当作只读检查。部署或不支持软链接时按目标选择普通安装。构建后从其他目录验证包前缀、接口、可执行入口与配置，针对修改运行相关测试。若同名包覆盖或构建缓存异常，按构建与环境说明定位。
