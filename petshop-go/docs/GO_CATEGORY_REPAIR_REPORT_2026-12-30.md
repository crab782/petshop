# Go 后端 Category 模块修复报告

日期：2026-12-30

## 修复范围

本批次修复了 Go 后端 `category` 模块：

- 分类创建补齐 MySQL 非空字段默认值。
- 增加分类名称、分类代码、重复编码校验。
- 支持分类详情、更新、删除、状态切换和特殊规则。
- 增加分类树构建、子分类删除保护和批量排序持久化。
- 修正 `enabled=True/False` 等大小写布尔过滤参数。
- 补齐商家公开要求接口和受保护接口的 403 契约。

## 验证结果

```bash
python3 -m pytest tests/category -q
```

| 指标 | 数量 |
|---|---:|
| Total | 159 |
| Passed | 147 |
| Failed | 0 |
| Skipped | 12 |

Pytest exit status：`0`

修复前基线：

| 指标 | 数量 |
|---|---:|
| Total | 155 |
| Passed | 102 |
| Failed | 41 |
| Skipped | 12 |

## Go 验证

```bash
cd petshop-go
go test ./...
```

结果：全部 Go 测试通过。
