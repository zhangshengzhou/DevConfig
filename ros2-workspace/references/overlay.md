# 构建、依赖与环境

## 加载了哪个包

先在故障环境记录 ROS_DISTRO、AMENT_PREFIX_PATH、CMAKE_PREFIX_PATH、PYTHONPATH、解释器及入口路径。比较终端、容器和服务进程。用 `ros2 pkg prefix 包名` 和 `ros2 interface show 包名/msg/类型名` 复核实际来源，替换示例占位符。Python 检查模块的 __file__，C++ 检查 CMake 缓存中的依赖路径和实际加载的库。改变通信域无法修复本地包冲突。

对使用 ament 索引的工作空间，可运行技能附带的只读脚本。以下为 Bash 示例，先将 SKILL_DIR 设置为技能目录的绝对路径，在工作空间根目录运行。

```bash
python3 "$SKILL_DIR/scripts/check_overlay.py" "$PWD"
```

默认递归检查 src，根目录含 package.xml 时按单包处理。可重复使用 --source 指定源码目录，--install 指定安装根，路径相对工作空间或使用绝对路径。部分构建用可重复的 --package 指定包名。脚本跳过忽略目录和目录软链接，软链接包可显式指定为源码根。复杂发现规则以项目工具为准。

脚本按 AMENT_PREFIX_PATH 顺序列出匹配前缀。LOCAL 表示首选来自目标合并或独立安装目录，FOREIGN 表示其他前缀优先，MISSING 表示未找到，CHECK 表示源码中的常规 msg、srv、action 文件缺失于安装副本或文本有差异。退出码 0 表示所查项一致，1 表示需核对，2 表示输入或环境不足。部分构建、刻意复用底层包或注释差异需人工判断。该检查不验证生成绑定、ABI、IDL 或运行中的进程。

## 构建与回归

优先使用项目已有入口。常规 colcon 工程可用 `colcon build --packages-up-to 包名` 构建目标及其工作空间依赖。修改公共定义后另行覆盖下游，必要时构建整个工作空间。构建时避免继承同名旧 overlay。验证时在独立环境按顺序加载已确认的底层环境和目标安装环境，注意 setup 脚本可能带入旧前缀。

从源码目录外检查安装后的可执行入口、launch、配置和资源。按范围运行 `colcon test --packages-select 包名`，再用 `colcon test-result --verbose` 检查本次结果。若缓存引用旧路径，优先隔离构建目录并保留原始日志。
