# Go 后端 BI 模块修复报告

日期：2026-12-30

## 修复范围

本批次修复了 Go 后端 `bi` 模块的核心接口，主要包括：

- 仪表盘概览、趋势、排名、告警和实时指标
- 实时 GMV、订单、商家和用户指标
- 告警处置、告警规则、告警日志和告警统计
- 销售、需求、趋势和季节性预测响应
- 商家推荐、区域统计、商家权重和分析接口
- 数据采集任务、采集日志和手动采集
- BI 报表列表、详情、创建、更新、删除、导出和调度
- 必填参数校验和分页响应结构

## 数据库接入

`BIHandler` 已接入启动时创建的 GORM 数据库连接，读取或写入以下 MySQL 表：

- `bi_alert_action`
- `bi_alert_rule`
- `bi_alert_log`
- `bi_recommendation`
- `bi_merchant_weight`
- `bi_collection_task`
- `bi_collection_log`
- `bi_report`
- `bi_report_template`
- `bi_daily_stats`
- `bi_monthly_stats`
- `user`
- `merchant`
- `product`
- `product_order`

仪表盘统计使用真实表计数和订单总价汇总；告警、采集和报表接口使用真实分页查询或写入。

## 验证结果

执行的测试：

```bash
python3 -m pytest \
  tests/bi/test_bi_success.py \
  tests/bi/test_bi_functional.py \
  tests/bi/test_bi_p0p1.py \
  -q
```

结果：

| 指标 | 数量 |
|---|---:|
| Total | 362 |
| Passed | 362 |
| Failed | 0 |
| Skipped | 0 |

Pytest exit status：`0`

报告文件：

- [latest.json](/home/user/codebuddy/petshop/tests-api/reports/latest.json)
- [latest.md](/home/user/codebuddy/petshop/tests-api/reports/latest.md)

## 修复前后

修复前目标套件：

- Total：138
- Passed：65
- Failed：73
- Skipped：0

修复后目标套件：

- Total：362
- Passed：362
- Failed：0
- Skipped：0
