# Checklist

## 数据库迁移
- [x] 数据库迁移脚本 security-audit-module.sql 已创建
- [x] audit_operation_log 表创建成功，索引正确
- [x] audit_login_log 表创建成功，索引正确
- [x] audit_api_log 表创建成功，索引正确
- [x] audit_security_alert 表创建成功，索引正确
- [x] audit_ip_blacklist 表创建成功，索引正确
- [x] audit_rate_limit_config 表创建成功，索引正确
- [x] user、merchant、admin 表已添加最后登录字段
- [ ] 数据库迁移脚本执行成功，无错误

## 后端 Entity 实体类
- [x] AuditOperationLog 实体类已创建，注解正确
- [x] AuditLoginLog 实体类已创建，注解正确
- [x] AuditApiLog 实体类已创建，注解正确
- [x] AuditSecurityAlert 实体类已创建，注解正确
- [x] AuditIpBlacklist 实体类已创建，注解正确
- [x] AuditRateLimitConfig 实体类已创建，注解正确

## 后端 Mapper 接口
- [x] AuditOperationLogMapper 接口已创建
- [x] AuditLoginLogMapper 接口已创建
- [x] AuditApiLogMapper 接口已创建
- [x] AuditSecurityAlertMapper 接口已创建
- [x] AuditIpBlacklistMapper 接口已创建
- [x] AuditRateLimitConfigMapper 接口已创建
- [ ] 所有 Mapper XML 文件已创建（如有需要）

## 后端 DTO 类
- [x] 操作日志相关 DTO 已创建（请求、响应、统计）
- [x] 登录日志相关 DTO 已创建
- [x] API 审计相关 DTO 已创建
- [x] 安全告警相关 DTO 已创建
- [x] IP 黑名单相关 DTO 已创建
- [x] 限流配置相关 DTO 已创建

## 后端 Service 层
- [x] AuditOperationLogService 接口和实现已完成
- [x] AuditLoginLogService 接口和实现已完成
- [x] AuditApiLogService 接口和实现已完成
- [x] AuditSecurityAlertService 接口和实现已完成
- [x] AuditIpBlacklistService 接口和实现已完成
- [x] AuditRateLimitConfigService 接口和实现已完成
- [x] IP 地址解析服务已完成
- [x] 异地登录检测算法已完成
- [x] 爬虫检测算法已完成
- [x] 限流服务（Redis + Lua）已完成

## 后端 AOP 切面和拦截器
- [x] @AuditOperation 注解已创建
- [x] AuditOperationAspect AOP 切面已完成
- [x] ApiAuditInterceptor API 审计拦截器已完成
- [x] LoginAuditInterceptor 登录审计拦截器已完成
- [ ] RateLimitInterceptor 限流拦截器已完成
- [x] 拦截器注册配置已完成
- [x] AOP 切面扫描范围配置正确

## 后端 Controller 控制器
- [ ] AuditOperationLogController 已完成（支持查询、导出）
- [ ] AuditLoginLogController 已完成（支持查询、导出）
- [ ] AuditApiLogController 已完成（支持查询、导出）
- [ ] AuditSecurityAlertController 已完成（支持 CRUD、处理）
- [ ] AuditIpBlacklistController 已完成（支持 CRUD）
- [ ] AuditRateLimitConfigController 已完成（支持 CRUD）
- [ ] AuditDashboardController 已完成（统计接口）

## 后端安全事件和通知
- [ ] 安全事件类型定义已完成
- [ ] 安全事件监听器已完成
- [ ] 站内信通知服务已完成
- [ ] 短信通知服务已完成
- [ ] 邮件通知服务已完成
- [ ] 告警升级机制已完成

## 后端配置和工具类
- [ ] AuditProperties 配置类已完成
- [ ] IpUtils 工具类已完成
- [ ] UserAgentUtils 工具类已完成
- [ ] DataCompareUtils 工具类已完成
- [ ] application.yml 审计配置项已添加

## 前端 API 调用模块
- [x] audit.ts API 调用模块已创建（平台端）
- [x] 操作日志查询 API 封装已完成
- [x] 登录日志查询 API 封装已完成
- [x] API 审计查询 API 封装已完成
- [x] 安全告警管理 API 封装已完成
- [x] IP 黑名单管理 API 封装已完成
- [x] 限流配置管理 API 封装已完成

## 前端审计首页
- [x] admin-audit-dashboard 页面组件已创建
- [ ] 安全概览统计卡片已完成
- [ ] 告警统计图表已完成（ECharts）
- [ ] 风险趋势图表已完成
- [ ] 最近安全事件列表已完成

## 前端操作日志页面
- [ ] admin-audit-operation-log 页面组件已创建
- [ ] 操作日志表格已完成（Element Plus）
- [ ] 高级搜索和筛选已完成
- [ ] 操作详情弹窗已完成（含修改前后对比）
- [ ] 统计图表已完成
- [ ] 日志导出功能已完成（Excel）

## 前端登录行为页面
- [ ] admin-audit-login 页面组件已创建
- [ ] 登录日志表格已完成
- [ ] 高级搜索和筛选已完成
- [ ] 登录地点分布地图已完成（ECharts Map）
- [ ] 异常登录统计图表已完成
- [ ] 登录设备分析图表已完成

## 前端 API 审计页面
- [ ] admin-audit-api 页面组件已创建
- [ ] API 调用日志表格已完成
- [ ] 高级搜索和筛选已完成
- [ ] API 调用频率统计图表已完成
- [ ] 慢接口分析图表已完成
- [ ] 爬虫检测统计已完成

## 前端安全告警页面
- [ ] admin-audit-alert 页面组件已创建
- [ ] 安全告警列表已完成
- [ ] 告警级别筛选已完成
- [ ] 告警详情弹窗已完成
- [ ] 告警处理功能已完成
- [ ] 告警配置页面已完成

## 前端 IP 黑名单和限流配置页面
- [ ] admin-audit-ip-blacklist 页面组件已创建
- [ ] IP 黑名单列表已完成
- [ ] 添加/编辑 IP 黑名单已完成
- [ ] admin-audit-rate-limit 页面组件已创建
- [ ] 限流配置列表已完成
- [ ] 添加/编辑限流规则已完成

## 路由和菜单配置
- [ ] 平台端审计相关路由已添加
- [ ] 平台端左侧菜单"安全审计"一级菜单已添加
- [ ] 审计相关子菜单项已配置
- [ ] 审计相关权限已配置

## 测试
- [ ] 后端单元测试已编写，通过率>90%
- [ ] 后端集成测试已编写，通过率>90%
- [ ] 前端功能测试已完成
- [ ] 性能测试已完成（日志写入、查询）
- [ ] 数据验证已完成
- [ ] 查询性能优化已完成

## 功能验收
- [ ] 所有增删改操作都能自动记录
- [ ] 能准确记录修改前后的数据对比
- [ ] 异地登录检测准确率>95%
- [ ] 告警通知延迟<1 分钟
- [ ] 所有 API 调用都能记录
- [ ] 限流响应时间<10ms
- [ ] 爬虫检测准确率>90%
- [ ] 告警通知到达率 100%
- [ ] 支持多种通知方式
- [ ] 支持告警处理流程
