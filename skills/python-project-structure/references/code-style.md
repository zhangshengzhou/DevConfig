# Python 代码与注释

优先沿用已有风格和检查配置。新项目可在 pyproject.toml 使用以下起点，按最低支持版本调整 target-version。不要覆盖既有规则。

```toml
[tool.ruff]
line-length = 88
target-version = "py310"

[tool.ruff.lint]
select = ["E", "F", "I"]

[tool.ruff.format]
quote-style = "double"
indent-style = "space"
```

核心模块概述职责。公共函数优先使用类型标注，按需记录输入输出、单位、范围、维度、数据格式、异常与副作用。注释解释不明显的假设和实现原因，省略复述语句的注释。保持已有文档字符串风格。

检查时使用 ruff format --check 和 ruff check。需要修复时限制到相关文件，检查自动修复差异，避免顺带格式化无关模块。
