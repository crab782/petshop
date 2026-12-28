# scheduled-tasks（定时任务）接口清单

> 扫描方式：静态解析 Java 源码中的 Spring MVC 映射注解；未启动应用。接口归属按业务职责归类，遗留 `core` 目录中的接口按业务域归入对应模块。

## 1. 统计

| 指标 | 数值 |
|---|---:|
| Controller 类数 | 0 |
| 映射方法数（类内映射注解数） | 0 |
| 接口记录数（相同 URL 不同 Method/路径拆行） | 0 |
| 源码 public 方法数（解析口径，含内部类/辅助方法） | 0 |

## 2. 结论

本模块未发现 `@RestController`、`@Controller` 或方法级 HTTP 映射注解，也没有发现通过 `RouterFunction`、配置注册 Handler 暴露的业务接口。模块职责见 `docs/迁移分析/02-模块业务关系.md`；本模块的 HTTP 接口数为 **0**。

说明：所有模块共用的框架自动端点、WebSocket 端点和其他非 Controller HTTP 暴露机制见 [00-汇总与校验.md](00-汇总与校验.md)。
