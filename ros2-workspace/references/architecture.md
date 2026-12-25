# 新建工程与包边界

## 从最小结构开始

单个节点通常从一个功能包开始。已有仓库本身是包时先确认上层工作空间，避免嵌套创建第二套工作空间。以下是可裁剪的多包示例，示意 C++ 与 Python 两种实现布局，不要求同时创建。

```text
sample_ws/
├── README.md
├── .gitignore
├── pyproject.toml                 # 需要统一管理 Python 第三方依赖时
├── uv.lock                        # 采用 uv 时由工具生成
└── src/
    ├── sample_filter/             # ament_cmake 功能包
    │   ├── package.xml
    │   ├── CMakeLists.txt
    │   ├── include/sample_filter/ # 有公开头文件时
    │   ├── src/
    │   ├── config/filter.yaml
    │   ├── launch/filter.launch.py
    │   └── test/
    ├── sample_monitor/            # ament_python 功能包
    │   ├── package.xml
    │   ├── setup.py
    │   ├── setup.cfg
    │   ├── resource/sample_monitor
    │   ├── sample_monitor/
    │   │   ├── __init__.py
    │   │   └── monitor_node.py
    │   └── test/
    ├── sample_interfaces/         # 需要共享自定义类型时
    │   ├── package.xml
    │   ├── CMakeLists.txt
    │   └── msg/Reading.msg
    └── sample_bringup/            # 需要组合多个模块时
        ├── package.xml
        ├── CMakeLists.txt
        └── launch/system.launch.py
```

只建实际需要的文件。Python 包需要配置和启动描述时同样使用 config/ 与 launch/。README 记录目标平台、前置条件、构建、环境加载、独立运行、系统启动和测试入口。按实际路径忽略根目录 /build/、/install/、/log/、/.venv/ 和本地缓存。保留锁文件、标定、模型清单和测试夹具，避免按扩展名整类排除。

## 依赖方向

- 功能包按职责聚合相关节点、组件和库。将可复用算法、协议或数据变换与 ROS 回调隔离，能用纯输入输出测试。新增独立进程不一定需要新增包。
- 系统入口依赖被组合模块，功能包可独立运行或在最小测试容器中加载。功能包不反向依赖 bringup。两个包互相引用时查明共享的是数据定义、纯逻辑还是启动编排，分别提取到底层接口、公共库或上层组合。
- 节点内部默认值归功能包，部署差异由系统入口传参。跨包共享的标定、描述和模型优先复用现有资源所有者，多方独立部署确有需要时再提取资源包。

## Interfaces

先检索标准类型和已有定义，核对单位、时间、坐标系、精度及失败语义。持续样本用 topic，短请求响应用 service，需要反馈、结果或取消的长任务考虑 action。按需增加 msg/、srv/、action/。对外类型名采用项目一致的命名，通用包名容易与其他工作空间碰撞，新建共享包可带领域前缀。

多包共享自定义类型时优先独立的接口包。仅放数据契约、生成声明、相关文档与测试。接口包只依赖生成工具和被引用的底层类型，不引入驱动、算法、业务节点或启动逻辑。Python 消费者也可使用独立 ament_cmake 包生成的绑定。

以 sample_interfaces 为例，以下片段放在 find_package(ament_cmake REQUIRED) 之后、ament_package() 之前。只列实际文件。

```cmake
find_package(rosidl_default_generators REQUIRED)
rosidl_generate_interfaces(${PROJECT_NAME}
  "msg/Reading.msg"
)
```

对应 package.xml 在已有 ament_cmake 声明之外增加以下条目。

```xml
<buildtool_depend>rosidl_default_generators</buildtool_depend>
<exec_depend>rosidl_default_runtime</exec_depend>
<member_of_group>rosidl_interface_packages</member_of_group>
```

引用外部消息时同步在清单声明类型包、CMake 查找该包并将它列入生成调用的 DEPENDENCIES。消费包按使用方式声明依赖，C++ 目标链接对应类型支持，Python 验证生成模块的实际导入。调整字段时同步检查所有生产者、消费者、桥接、模拟数据和旧记录。重建并加载目标环境后用 `ros2 interface show sample_interfaces/msg/Reading` 对照，再验证序列化和消费行为。
