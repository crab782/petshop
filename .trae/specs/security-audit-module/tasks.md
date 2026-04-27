# Tasks

- [x] 任务 1: 数据库设计和迁移
  - [x] 子任务 1.1: 创建数据库迁移脚本 security-audit-module.sql
  - [x] 子任务 1.2: 创建 audit_operation_log 表（操作日志表）
  - [x] 子任务 1.3: 创建 audit_login_log 表（登录日志表）
  - [x] 子任务 1.4: 创建 audit_api_log 表（API 调用日志表）
  - [x] 子任务 1.5: 创建 audit_security_alert 表（安全告警表）
  - [x] 子任务 1.6: 创建 audit_ip_blacklist 表（IP 黑名单表）
  - [x] 子任务 1.7: 创建 audit_rate_limit_config 表（限流配置表）
  - [x] 子任务 1.8: 在 user、merchant、admin 表添加最后登录相关字段
  - [x] 子任务 1.9: 执行数据库迁移脚本

- [x] 任务 2: 后端 - Entity 实体类
  - [x] 子任务 2.1: 创建 AuditOperationLog 实体类
  - [x] 子任务 2.2: 创建 AuditLoginLog 实体类
  - [x] 子任务 2.3: 创建 AuditApiLog 实体类
  - [x] 子任务 2.4: 创建 AuditSecurityAlert 实体类
  - [x] 子任务 2.5: 创建 AuditIpBlacklist 实体类
  - [x] 子任务 2.6: 创建 AuditRateLimitConfig 实体类

- [x] 任务 3: 后端 - Mapper 接口
  - [x] 子任务 3.1: 创建 AuditOperationLogMapper 接口
  - [x] 子任务 3.2: 创建 AuditLoginLogMapper 接口
  - [x] 子任务 3.3: 创建 AuditApiLogMapper 接口
  - [x] 子任务 3.4: 创建 AuditSecurityAlertMapper 接口
  - [x] 子任务 3.5: 创建 AuditIpBlacklistMapper 接口
  - [x] 子任务 3.6: 创建 AuditRateLimitConfigMapper 接口

- [x] 任务 4: 后端 - DTO 数据传输对象
  - [x] 子任务 4.1: 创建操作日志相关 DTO（请求、响应、统计）
  - [x] 子任务 4.2: 创建登录日志相关 DTO
  - [x] 子任务 4.3: 创建 API 审计相关 DTO
  - [x] 子任务 4.4: 创建安全告警相关 DTO
  - [x] 子任务 4.5: 创建 IP 黑名单相关 DTO
  - [x] 子任务 4.6: 创建限流配置相关 DTO

- [x] 任务 5: 后端 - Service 层
  - [x] 子任务 5.1: 创建 AuditOperationLogService 接口和实现
  - [x] 子任务 5.2: 创建 AuditLoginLogService 接口和实现
  - [x] 子任务 5.3: 创建 AuditApiLogService 接口和实现
  - [x] 子任务 5.4: 创建 AuditSecurityAlertService 接口和实现
  - [x] 子任务 5.5: 创建 AuditIpBlacklistService 接口和实现
  - [x] 子任务 5.6: 创建 AuditRateLimitConfigService 接口和实现
  - [x] 子任务 5.7: 实现 IP 地址解析服务（调用第三方 API）
  - [x] 子任务 5.8: 实现异地登录检测算法
  - [x] 子任务 5.9: 实现爬虫检测算法
  - [x] 子任务 5.10: 实现限流服务（基于 Redis + Lua）

- [x] 任务 6: 后端 - AOP 切面和拦截器
  - [x] 子任务 6.1: 创建@AuditOperation 注解
  - [x] 子任务 6.2: 创建 AuditOperationAspect AOP 切面
  - [x] 子任务 6.3: 创建 ApiAuditInterceptor API 审计拦截器
  - [x] 子任务 6.4: 创建 LoginAuditInterceptor 登录审计拦截器
  - [x] 子任务 6.5: 创建 RateLimitInterceptor 限流拦截器
  - [x] 子任务 6.6: 配置拦截器注册
  - [x] 子任务 6.7: 配置 AOP 切面扫描范围

- [x] 任务 7: 后端 - Controller 控制器（高优先级）
  - [x] 子任务 7.1: 创建 AuditOperationLogController（操作日志查询）
  - [x] 子任务 7.2: 创建 AuditLoginLogController（登录日志查询）
  - [x] 子任务 7.3: 创建 AuditApiLogController（API 审计查询）
  - [x] 子任务 7.4: 创建 AuditSecurityAlertController（安全告警管理）
  - [x] 子任务 7.5: 创建 AuditIpBlacklistController（IP 黑名单管理）
  - [x] 子任务 7.6: 创建 AuditRateLimitConfigController（限流配置管理）
  - [x] 子任务 7.7: 创建 AuditDashboardController（审计首页统计）

- [ ] 任务 8: 后端 - 安全事件和通知（低优先级）
  - [ ] 子任务 8.1: 定义安全事件类型（SecurityEvent）
  - [ ] 子任务 8.2: 创建安全事件监听器（SecurityEventListener）
  - [ ] 子任务 8.3: 实现站内信通知服务
  - [ ] 子任务 8.4: 实现短信通知服务（集成第三方 SMS）
  - [ ] 子任务 8.5: 实现邮件通知服务（集成 SMTP）
  - [ ] 子任务 8.6: 实现告警升级机制

- [x] 任务 9: 后端 - 配置和工具类（中优先级）
  - [x] 子任务 9.1: 创建 AuditProperties 配置类
  - [x] 子任务 9.2: 创建 IpUtils 工具类（IP 解析、地理位置）
  - [x] 子任务 9.3: 创建 UserAgentUtils 工具类（解析浏览器、设备信息）
  - [x] 子任务 9.4: 创建 DataCompareUtils 工具类（数据对比）
  - [x] 子任务 9.5: 在 application.yml 添加审计配置项

- [x] 任务 10: 前端 - API 调用模块
  - [x] 子任务 10.1: 创建 audit.ts API 调用模块（平台端）
  - [x] 子任务 10.2: 封装操作日志查询 API
  - [x] 子任务 10.3: 封装登录日志查询 API
  - [x] 子任务 10.4: 封装 API 审计查询 API
  - [x] 子任务 10.5: 封装安全告警管理 API
  - [x] 子任务 10.6: 封装 IP 黑名单管理 API
  - [x] 子任务 10.7: 封装限流配置管理 API

- [x] 任务 11: 前端 - 审计首页（平台端）
  - [x] 子任务 11.1: 创建 admin-audit-dashboard 页面组件
  - [x] 子任务 11.2: 实现安全概览统计卡片
  - [x] 子任务 11.3: 实现告警统计图表（ECharts）
  - [x] 子任务 11.4: 实现风险趋势图表
  - [x] 子任务 11.5: 实现最近安全事件列表

- [x] 任务 12: 前端 - 操作日志页面（平台端）
  - [x] 子任务 12.1: 创建 admin-audit-operation-log 页面组件
  - [x] 子任务 12.2: 实现操作日志表格（Element Plus Table）
  - [x] 子任务 12.3: 实现高级搜索和筛选
  - [x] 子任务 12.4: 实现操作详情弹窗（含修改前后对比）
  - [x] 子任务 12.5: 实现统计图表（操作类型分布、趋势）
  - [x] 子任务 12.6: 实现日志导出功能（Excel）

- [x] 任务 13: 前端 - 登录行为页面（平台端）
  - [x] 子任务 13.1: 创建 admin-audit-login 页面组件
  - [x] 子任务 13.2: 实现登录日志表格
  - [x] 子任务 13.3: 实现高级搜索和筛选
  - [x] 子任务 13.4: 实现登录地点分布地图（ECharts Map）
  - [x] 子任务 13.5: 实现异常登录统计图表
  - [x] 子任务 13.6: 实现登录设备分析图表

- [x] 任务 14: 前端 - API 审计页面（平台端）
  - [x] 子任务 14.1: 创建 admin-audit-api 页面组件
  - [x] 子任务 14.2: 实现 API 调用日志表格
  - [x] 子任务 14.3: 实现高级搜索和筛选
  - [x] 子任务 14.4: 实现 API 调用频率统计图表
  - [x] 子任务 14.5: 实现慢接口分析图表
  - [x] 子任务 14.6: 实现爬虫检测统计

- [x] 任务 15: 前端 - 安全告警页面（平台端）
  - [x] 子任务 15.1: 创建 admin-audit-alert 页面组件
  - [x] 子任务 15.2: 实现安全告警列表
  - [x] 子任务 15.3: 实现告警级别筛选
  - [x] 子任务 15.4: 实现告警详情弹窗
  - [x] 子任务 15.5: 实现告警处理功能
  - [x] 子任务 15.6: 实现告警配置页面

- [x] 任务 16: 前端 - IP 黑名单和限流配置页面（平台端）
  - [x] 子任务 16.1: 创建 admin-audit-ip-blacklist 页面组件
  - [x] 子任务 16.2: 实现 IP 黑名单列表
  - [x] 子任务 16.3: 实现添加/编辑 IP 黑名单
  - [x] 子任务 16.4: 创建 admin-audit-rate-limit 页面组件
  - [x] 子任务 16.5: 实现限流配置列表
  - [x] 子任务 16.6: 实现添加/编辑限流规则

- [x] 任务 17: 路由和菜单配置
  - [x] 子任务 17.1: 在平台端路由添加审计相关路由
  - [x] 子任务 17.2: 在平台端左侧菜单添加"安全审计"一级菜单
  - [x] 子任务 17.3: 配置审计相关子菜单项
  - [x] 子任务 17.4: 配置审计相关权限

- [ ] 任务 18: 测试和优化（必要步骤）
  - [ ] 子任务 18.1: 编写后端单元测试
  - [ ] 子任务 18.2: 编写后端集成测试
  - [ ] 子任务 18.3: 前端功能测试
  - [ ] 子任务 18.4: 性能测试（日志写入、查询）
  - [ ] 子任务 18.5: 数据验证
  - [ ] 子任务 18.6: 优化查询性能（索引、分页）
  - [ ] 子任务 18.7: 代码审查和优化

# Task Dependencies
- 任务 2-9 依赖于 任务 1（数据库设计）
- 任务 10-16 依赖于 任务 2-9（后端实现）
- 任务 17 依赖于 任务 10-16（前端页面）
- 任务 18 依赖于 任务 1-17（所有功能实现）
