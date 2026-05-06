# 后端 Java 项目集成 Flyway - 验证检查清单

## 依赖配置
- [ ] Flyway Core 依赖已添加到 pom.xml
- [ ] Flyway 版本 >= 10.0.0
- [ ] Maven 编译成功

## 配置文件
- [ ] application.yml 包含 spring.flyway 配置
- [ ] spring.flyway.enabled=true
- [ ] spring.flyway.validate-on-migrate=true
- [ ] spring.flyway.baseline-on-migrate=true
- [ ] application-prod.yml 包含相应配置
- [ ] application-prod.yml 中 clean-disabled=true

## 迁移脚本目录
- [ ] src/main/resources/db/migration 目录存在
- [ ] 包含 V000__baseline.sql 基线脚本
- [ ] 包含 CRM 模块脚本（V001-V003）
- [ ] 包含分析追踪系统脚本
- [ ] 脚本命名符合 Flyway 规范（V版本__描述.sql）

## 功能验证
- [ ] 应用启动时 Flyway 自动执行迁移
- [ ] 启动日志显示迁移信息
- [ ] flyway_schema_history 表已创建
- [ ] flyway_schema_history 表包含迁移记录
- [ ] 迁移失败时应用启动失败

## 文档
- [ ] 迁移脚本管理文档已更新
- [ ] 包含 Flyway 使用说明
- [ ] 包含迁移流程说明