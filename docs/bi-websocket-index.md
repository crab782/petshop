# BI WebSocket 实时推送功能文档索引

## 📚 文档列表

本文档索引涵盖了 BI WebSocket 实时推送功能的所有相关文档。

### 1. 快速启动指南
📄 [bi-websocket-quickstart.md](./bi-websocket-quickstart.md)

**适合人群**: 初次使用者  
**内容**: 
- 快速配置和启动步骤
- 基础测试方法
- 常见问题排查
- 性能测试入门

**预计阅读时间**: 10 分钟

---

### 2. 完整开发指南
📄 [bi-websocket-guide.md](./bi-websocket-guide.md)

**适合人群**: 开发者  
**内容**:
- 详细架构说明
- 完整配置说明
- 前后端集成示例
- 消息格式详解
- 扩展开发指南

**预计阅读时间**: 30 分钟

---

### 3. 实现总结
📄 [bi-websocket-implementation-summary.md](./bi-websocket-implementation-summary.md)

**适合人群**: 技术负责人、架构师  
**内容**:
- 功能完成情况
- 文件清单
- 技术栈说明
- 性能指标
- 后续优化建议

**预计阅读时间**: 20 分钟

---

## 🗂️ 代码文件索引

### 后端文件结构

```
src/main/java/com/petshop/bi/
├── config/
│   ├── WebSocketConfig.java          # WebSocket 主配置
│   ├── BiWebSocketManager.java       # 连接管理器
│   └── BiPushProperties.java         # 推送配置属性
├── entity/
│   ├── BiMessage.java                # 消息实体
│   └── BiAlert.java                  # 警报实体
├── handler/
│   └── BiWebSocketHandler.java       # WebSocket 处理器
├── interceptor/
│   └── BiAuthInterceptor.java        # JWT 认证拦截器
├── broker/
│   └── BiMessageBroker.java          # 消息代理
├── service/
│   ├── BiPushService.java            # 推送服务接口
│   └── impl/
│       └── BiPushServiceImpl.java    # 推送服务实现
└── schedule/
    └── BiPushSchedule.java           # 定时推送任务
```

### 前端文件结构

```
petshop-vue/src/
├── utils/
│   └── bi-websocket.js               # WebSocket 客户端工具
└── views/admin/bi-dashboard/
    └── index.vue                     # BI 仪表盘组件
```

### 文档文件结构

```
docs/
├── bi-websocket-index.md             # 本文档（索引）
├── bi-websocket-quickstart.md        # 快速启动指南
├── bi-websocket-guide.md             # 完整开发指南
└── bi-websocket-implementation-summary.md  # 实现总结
```

---

## 🎯 快速导航

### 我想...

#### 快速开始使用
→ 阅读 [快速启动指南](./bi-websocket-quickstart.md)

#### 了解如何集成到项目
→ 阅读 [完整开发指南](./bi-websocket-guide.md) 的"使用方法"章节

#### 查看实现了哪些功能
→ 阅读 [实现总结](./bi-websocket-implementation-summary.md) 的"功能特性"章节

#### 了解推送的数据格式
→ 阅读 [完整开发指南](./bi-websocket-guide.md) 的"消息格式"章节

#### 学习如何编写前端代码
→ 阅读 [完整开发指南](./bi-websocket-guide.md) 的"使用方法"章节 + 查看 `petshop-vue/src/utils/bi-websocket.js`

#### 了解性能指标
→ 阅读 [实现总结](./bi-websocket-implementation-summary.md) 的"性能指标"章节

#### 进行性能优化
→ 阅读 [实现总结](./bi-websocket-implementation-summary.md) 的"后续优化建议"章节

#### 排查问题
→ 阅读 [快速启动指南](./bi-websocket-quickstart.md) 的"常见问题排查"章节

---

## 📊 功能概览

### 推送类型

| 类型 | 频率 | 说明 |
|------|------|------|
| 核心指标 | 5 秒 | 用户数、订单数、营收等 |
| 警报信息 | 实时 | 业务异常告警 |
| 区域数据 | 10 秒 | 商家区域分布 |
| 排行榜 | 30 秒 | 商家/服务排行 |

### 技术特性

- ✅ 基于 Spring WebSocket + STOMP
- ✅ 支持 100+ 并发连接
- ✅ 推送延迟 < 1 秒
- ✅ JWT 认证授权
- ✅ 消息速率限制
- ✅ 心跳检测
- ✅ 自动重连

### 支持的 Topic

```
/topic/metrics           # 核心指标
/topic/alerts            # 所有警报
/topic/alerts/critical   # 严重警报
/topic/alerts/warning    # 警告警报
/topic/alerts/info       # 信息警报
/topic/region-data       # 区域数据
/topic/ranking           # 排行榜
/queue/admin/alerts      # 管理员警报队列
```

---

## 🔧 配置参考

### 后端配置 (application.yml)

```yaml
bi:
  push:
    enabled: true                    # 是否启用
    metrics-interval: 5000           # 指标推送间隔
    region-data-interval: 10000      # 区域数据间隔
    ranking-interval: 30000          # 排行榜间隔
    max-connections: 500             # 最大连接数
    heartbeat-timeout: 60000         # 心跳超时
    max-messages-per-second: 10      # 每秒最大消息数
```

### 前端依赖

```json
{
  "dependencies": {
    "sockjs-client": "^1.5.1",
    "stompjs": "^2.3.3",
    "echarts": "^5.4.0"
  }
}
```

---

## 📖 推荐阅读顺序

### 对于开发者（建议顺序）

1. ✅ [实现总结](./bi-websocket-implementation-summary.md) - 了解整体架构
2. ✅ [快速启动指南](./bi-websocket-quickstart.md) - 快速运行示例
3. ✅ [完整开发指南](./bi-websocket-guide.md) - 深入学习细节
4. ✅ 源代码 - 查看具体实现

### 对于技术负责人（建议顺序）

1. ✅ [实现总结](./bi-websocket-implementation-summary.md) - 评估功能完整性
2. ✅ [完整开发指南](./bi-websocket-guide.md) - 了解技术方案
3. ✅ 性能测试 - 验证性能指标

### 对于运维人员（建议顺序）

1. ✅ [快速启动指南](./bi-websocket-quickstart.md) - 学习部署和监控
2. ✅ [完整开发指南](./bi-websocket-guide.md) - 监控与日志章节
3. ✅ [实现总结](./bi-websocket-implementation-summary.md) - 高可用建议

---

## 🆘 获取帮助

### 遇到问题？

1. **查看文档**: 大多数问题在文档中都有答案
2. **检查日志**: 后端和前端日志包含重要信息
3. **搜索 Issue**: 查看是否有类似问题报告
4. **联系团队**: 在项目中寻求帮助

### 常见错误代码

| 错误代码 | 说明 | 解决方案 |
|---------|------|----------|
| 401 | 认证失败 | 检查 JWT Token |
| 404 | 端点不存在 | 检查 WebSocket URL |
| 连接超时 | 网络问题 | 检查防火墙和代理 |
| 消息解析失败 | 格式错误 | 检查消息 JSON 格式 |

---

## 📝 更新日志

### v1.0.0 (2026-04-26)

- ✅ 初始版本发布
- ✅ 实现核心推送功能
- ✅ 支持 4 种推送类型
- ✅ 完整的文档体系
- ✅ 前端示例组件

---

## 📞 联系方式

- **项目地址**: `e:\g\petshop`
- **技术栈**: Spring Boot 3.2.0 + Vue 3.5
- **文档版本**: v1.0.0

---

## 🌟 反馈与建议

如果您有任何反馈或建议，请：

1. 提交 Issue 到项目仓库
2. 联系开发团队
3. 提交 Pull Request

---

**最后更新**: 2026-04-26  
**文档维护**: 开发团队
