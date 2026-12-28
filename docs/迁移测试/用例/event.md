# event 模块详细测试用例

- 模块：`event`（事件/Webhook 事件）
- 接口契约：`tests-api/contracts/modules/event.yaml`（`endpoints: []`，0 个 HTTP 接口）
- 接口清单：`docs/迁移分析/接口清单/event-接口清单.md`（Controller 类数 0、映射方法数 0）
- 代码范围：`src/main/java/com/petshop/event/*`（事件模型、Webhook 发布/推送/重试/定时监听）与 `com.petshop.listener.OrderCompletionListener`
- 测试账号：不适用（无 HTTP 接口）
- 说明：
  - 本模块没有 HTTP 接口，接口级、功能级（跨接口）与 E2E 均不适用；`tests-api/tests/event/` 保留占位测试，结果为 `2 skipped`。
  - 本模块的真实业务逻辑通过 Java 单元测试覆盖，共 5 个测试类、34 条用例。
  - 相关 HTTP 能力归属其他模块：`/api/tracking/events/**` 在 `analytics` 契约，Webhook 管理接口 `/api/v1/admin/webhook-events/**`、`/api/v1/developer/webhook-subscriptions/**` 在 `open-api` 契约；前端 `/admin/api/webhook-events` 页面归 `open-api`。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 类 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| EVENT-API-001 | 接口 | 全部 0 个契约端点 | — | 执行 `pytest tests/event` | 占位用例跳过 2 条（p0p1、success 各 1） | `tests-api/tests/event/test_event_p0p1.py`、`test_event_success.py` | 跳过（N/A：无 HTTP 接口） |
| EVENT-FUNC-001 | 功能 | 事件主链路 | — | — | N/A：无 HTTP 接口，业务规则由下列单元测试覆盖 | — | N/A |
| EVENT-UNIT-001 | 单元 | `WebhookRetryService#manualRetry` | Mock 事件服务与推送服务 | 事件不存在 / 状态 success / 状态 failed 推送成功 / 状态 failed 推送失败 | 不存在返回 false 且不推送；success 返回 true 且不推送；failed 重置 retryCount=0 后调用 `pushSync` 并返回其结果 | `src/test/java/com/petshop/event/WebhookRetryServiceTest.java`（ManualRetryTests） | 已通过 |
| EVENT-UNIT-002 | 单元 | `WebhookRetryService#calculateNextRetryTime`、`canRetry` | — | retryCount=0、retryCount=10 计算下次时间；空事件/成功/未达上限/已达上限判断 | 1 秒左右延迟；上限 60 秒；空事件、success、retryCount=maxRetries 返回 false，未达上限返回 true | 同上（BackoffTests） | 已通过 |
| EVENT-UNIT-003 | 单元 | `WebhookRetryService#retryWithBackoff` | Mock `pushSync` | 推送返回 true / false | true 不抛异常；false 抛出 `RuntimeException("Webhook 推送失败")` | 同上（RetryWithBackoffTests） | 已通过 |
| EVENT-UNIT-004 | 单元 | `WebhookEventPublisher#publishEvent` | Mock `ApplicationEventPublisher` | 发布 `order.created` 事件 | 发布 `WebhookEventData`，eventType/eventData 正确，timestamp 非空 | `src/test/java/com/petshop/event/WebhookEventPublisherTest.java`（PublishTests） | 已通过 |
| EVENT-UNIT-005 | 单元 | `WebhookEventPublisher#publishEventSync`、`handleEvent` | Mock 订阅服务与事件服务 | 2 个订阅时发布事件；无订阅时处理；首个订阅创建事件抛异常 | 每个订阅各创建 1 条事件，JSON 为 `{"orderId":1}`；无订阅不创建；首个失败后仍处理第 2 个订阅 | 同上（PublishTests、HandleEventTests） | 已通过 |
| EVENT-UNIT-006 | 单元 | `WebhookPushService#pushSync` | Mock `RestTemplate` 与订阅服务 | 订阅开启且 2xx；订阅不存在；订阅禁用；非 2xx；HTTP 抛异常 | 2xx 返回 true，请求头含 `X-Webhook-Secret`/`X-Webhook-Signature`/`User-Agent`，body 为含 eventId/eventType/subscriptionId 的 JSON；其余返回 false，订阅不存在/禁用不发 HTTP 请求 | `src/test/java/com/petshop/event/WebhookPushServiceTest.java`（PushSyncTests） | 已通过 |
| EVENT-UNIT-007 | 单元 | `WebhookPushService#pushAsync` | Mock `RestTemplate` 与订阅服务 | 推送成功；订阅禁用；非 2xx；HTTP 抛异常 | 成功调用 `updateEventStatus(1,"success",200,"推送成功")` 且不增加重试；禁用不更新事件；失败/异常调用 `incrementRetryCount(1)` | 同上（PushAsyncTests） | 已通过 |
| EVENT-UNIT-008 | 单元 | `WebhookEventListener#retryFailedEvents` | Mock 失败事件列表 | 无失败事件；2 条失败事件；首次增加次数抛异常；查询抛异常 | 无失败事件不增加次数；2 条各增加 1 次；抛异常时同事件再次尝试（共 2 次）后继续下一条；查询异常不向外传播 | `src/test/java/com/petshop/event/WebhookEventListenerTest.java`（RetryFailedEventsTests） | 已通过 |
| EVENT-UNIT-009 | 单元 | `WebhookEventListener#cleanupExpiredEvents` | Mock `remove` | remove 返回 true；remove 抛异常 | 按 30 天前条件调用 `remove`；异常不向外传播 | 同上（CleanupExpiredEventsTests） | 已通过 |
| EVENT-UNIT-010 | 单元 | `OrderCompletionListener#handleOrderCompletion` | Mock CRM 客户/会员服务 | 已有客户来源不同；客户不存在；userId 为空；客户查询抛异常 | 累计消费 100、来源改线上并保存、会员加积分；新建客户字段正确并累计消费；空用户不调用服务；查询异常不传播且仍更新会员积分 | `src/test/java/com/petshop/listener/OrderCompletionListenerTest.java`（OrderCompletionTests） | 已通过 |
| EVENT-UNIT-011 | 单元 | `OrderCompletionListener#handlePaymentSuccess` | Mock 会员服务 | 用户是会员 / 不是会员 | 会员调用 `calculateAndAddPoints(20, 50.00)`；非会员不调用 | 同上（PaymentSuccessTests） | 已通过 |
| EVENT-AUTO-001 | 自动化 | 全部 event 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py event` | 生成 `reports/modules/event.{json,xml}`，`tests=2, failures=0, errors=0, skipped=2` | `tests-api/scripts/run_module.py` | 已通过 |
| EVENT-E2E-001 | E2E | 前端页面 | — | — | N/A：无独立 event 前端路由/页面（`/admin/api/webhook-events` 归 open-api） | — | N/A |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **业务事件无生产方**：`PaymentSuccessEvent`、`OrderCompletionEvent`、`ReviewCreatedEvent` 在 `src/main/java` 中未发现 `new` 或 `publishEvent` 调用方，`PaymentSuccessListener`、`OrderCompletionListener` 不会被主链路触发。
2. **失败事件重试只计数不推送**：`WebhookEventListener.retryFailedEvents()` 仅对每条失败事件调用 `incrementRetryCount`，不调用 `WebhookPushService`/`WebhookRetryService`；`successCount` 恒为 0，`failCount` 恒递增；`incrementRetryCount` 抛异常时 catch 再次调用，可能重复累加。
3. **Webhook 事件服务为 stub**：`com.petshop.service.api.impl.WebhookEventServiceImpl` 的 `createEvent`/`getEventById`/`getFailedEvents`/`updateEventStatus`/`incrementRetryCount` 返回 null、空列表或 false；`WebhookEventPublisher` 私有 `sendWebhook` 只记日志，不调用推送服务，`publishEventSync` 实际只创建事件记录并输出日志。
4. **超时配置未生效**：`WebhookPushService` 定义了 `DEFAULT_TIMEOUT_SECONDS` 并读取 `subscription.getTimeoutSeconds()`，但未传给 `RestTemplate`，请求实际使用全局 RestTemplate 超时。
5. **订单来源判断口径不一致**：`OrderCompletionListener` 新建客户时按 `merchantId` 是否为空设置来源，后续同步按 `orderType`（online/offline）设置来源。

已知限制：本模块无 HTTP 接口，无法通过 pytest 做接口/功能级验证；单元测试为 Mockito 隔离测试，不启动 Spring 容器，因此 `@Async`、`@TransactionalEventListener`、`@Retryable`、`@Scheduled` 的代理行为未被验证。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / N/A |
| --- | --- | --- | --- |
| 接口 | 1 | 0 | 1 条占位跳过（2 个 pytest 用例） |
| 功能 | 1 | 0 | N/A（无 HTTP 接口） |
| 单元 | 11（34 条 JUnit 断言用例） | 11 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 1 | 0 | N/A（无前端页面） |
| 合计 | 15 | 12 | 3（接口占位跳过、功能 N/A、E2E N/A） |

> 状态更新日期：2026-12-27。单元测试 5 个类共 34 tests，0 失败；`run_module event` 为 `2 tests, 0 failed, 0 errors, 2 skipped`。
