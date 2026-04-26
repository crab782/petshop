# CRM 系统自动化启动与测试任务列表

## Task 1: 脚本基础架构

### Task 1.1: 创建脚本框架
- [ ] Task 1.1.1: 定义脚本参数 (SkipTests, ValidateCRM, LogLevel)
- [ ] Task 1.1.2: 设置错误处理机制 (Try-Catch, ErrorActionPreference)
- [ ] Task 1.1.3: 定义颜色输出函数 (Write-Info, Write-Success, Write-Error, Write-Warning)
- [ ] Task 1.1.4: 定义日志记录函数 (Initialize-Log, Write-Log)
- [ ] Task 1.1.5: 设置脚本工作目录和环境变量

### Task 1.2: 配置执行环境
- [ ] Task 1.2.1: 检查 PowerShell 版本 (需要 5.0+)
- [ ] Task 1.2.2: 检查 Java 环境 (JDK 17)
- [ ] Task 1.2.3: 检查 Node.js 环境 (v16+)
- [ ] Task 1.2.4: 检查 Maven 环境
- [ ] Task 1.2.5: 检查数据库连接 (MySQL)

## Task 2: 编译自动化

### Task 2.1: 清理编译缓存
- [ ] Task 2.1.1: 删除 target 目录
- [ ] Task 2.1.2: 删除前端 node_modules/.vite 缓存
- [ ] Task 2.1.3: 清理 Maven 本地缓存 (可选)
- [ ] Task 2.1.4: 显示清理进度和结果

### Task 2.2: 配置编译参数
- [ ] Task 2.2.1: 设置跳过测试参数 (-DskipTests)
- [ ] Task 2.2.2: 设置编译排除规则 (非 CRM 模块)
- [ ] Task 2.2.3: 配置错误容忍度 (继续执行)
- [ ] Task 2.2.4: 设置编译超时时间

### Task 2.3: 执行 Maven 编译
- [ ] Task 2.3.1: 执行 mvnw clean compile
- [ ] Task 2.3.2: 捕获编译输出
- [ ] Task 2.3.3: 过滤非 CRM 错误信息
- [ ] Task 2.3.4: 记录编译结果 (成功/警告/失败)
- [ ] Task 2.3.5: 显示编译统计信息

### Task 2.4: 编译结果验证
- [ ] Task 2.4.1: 检查 CRM 相关类是否编译成功
- [ ] Task 2.4.2: 验证生成的 class 文件
- [ ] Task 2.4.3: 检查依赖是否完整
- [ ] Task 2.4.4: 生成编译报告

## Task 3: 服务启动自动化

### Task 3.1: 启动后端服务
- [ ] Task 3.1.1: 配置后端启动参数
- [ ] Task 3.1.2: 启动 Spring Boot 应用 (后台进程)
- [ ] Task 3.1.3: 捕获后端启动日志
- [ ] Task 3.1.4: 监控启动进度
- [ ] Task 3.1.5: 检测服务是否可用 (健康检查)
- [ ] Task 3.1.6: 设置启动超时 (120 秒)

### Task 3.2: 验证后端服务
- [ ] Task 3.2.1: 调用健康检查接口 (/actuator/health)
- [ ] Task 3.2.2: 测试数据库连接
- [ ] Task 3.2.3: 验证 API 端点可访问性
- [ ] Task 3.2.4: 检查 Swagger UI 可访问
- [ ] Task 3.2.5: 记录后端启动状态

### Task 3.3: 启动前端服务
- [ ] Task 3.3.1: 切换到 petshop-vue 目录
- [ ] Task 3.3.2: 检查 node_modules 是否存在
- [ ] Task 3.3.3: 如需要则执行 npm install
- [ ] Task 3.3.4: 配置前端启动参数
- [ ] Task 3.3.5: 启动 Vue 开发服务器 (后台进程)
- [ ] Task 3.3.6: 捕获前端启动日志

### Task 3.4: 验证前端服务
- [ ] Task 3.4.1: 检测前端端口监听 (5173)
- [ ] Task 3.4.2: 访问前端首页
- [ ] Task 3.4.3: 验证页面加载成功
- [ ] Task 3.4.4: 检查代理配置
- [ ] Task 3.4.5: 记录前端启动状态

## Task 4: CRM 功能验证测试

### Task 4.1: 准备测试环境
- [ ] Task 4.1.1: 配置测试基础 URL
- [ ] Task 4.1.2: 准备测试账号 (管理员)
- [ ] Task 4.1.3: 配置测试超时参数
- [ ] Task 4.1.4: 初始化测试统计

### Task 4.2: 后端 API 测试
- [ ] Task 4.2.1: 测试用户管理 API
  - GET /api/admin/crm/users - 用户列表
  - GET /api/admin/crm/users/{id} - 用户详情
  - GET /api/admin/crm/users/risks - 风险用户
  - GET /api/admin/crm/users/churn-warning - 流失预警
- [ ] Task 4.2.2: 测试会员管理 API
  - GET /api/admin/crm/members/levels - 等级列表
  - GET /api/admin/crm/members/statistics/overview - 统计概览
- [ ] Task 4.2.3: 测试营销管理 API
  - GET /api/admin/crm/marketing/campaigns - 活动列表
  - GET /api/admin/crm/marketing/coupons - 优惠券列表
- [ ] Task 4.2.4: 测试客户服务 API
  - GET /api/admin/crm/service/tickets - 工单列表
  - GET /api/admin/crm/service/agents - 客服列表
  - GET /api/admin/crm/service/satisfaction/overview - 满意度
- [ ] Task 4.2.5: 测试口碑管理 API
  - GET /api/admin/crm/reputation/reviews - 评价列表
  - GET /api/admin/crm/reputation/statistics/overview - 统计概览
- [ ] Task 4.2.6: 记录 API 响应时间和状态码

### Task 4.3: 前端页面测试
- [ ] Task 4.3.1: 测试用户管理页面
  - 访问 /admin/crm/users
  - 验证页面加载 (< 3 秒)
  - 验证表格数据渲染
  - 验证搜索筛选功能
- [ ] Task 4.3.2: 测试会员管理页面
  - 访问 /admin/crm/member-management
  - 验证会员列表显示
  - 验证统计图表渲染 (ECharts)
- [ ] Task 4.3.3: 测试营销管理页面
  - 访问 /admin/crm/marketing/campaigns
  - 验证活动列表显示
  - 验证数据筛选功能
- [ ] Task 4.3.4: 测试客户服务页面
  - 访问 /admin/crm/service/tickets
  - 验证工单列表显示
  - 验证工单状态筛选
- [ ] Task 4.3.5: 测试口碑管理页面
  - 访问 /admin/crm/reputation/reviews
  - 验证评价列表显示
  - 验证统计图表渲染
- [ ] Task 4.3.6: 记录页面加载时间和错误

### Task 4.4: 数据完整性验证
- [ ] Task 4.4.1: 验证数据库表存在
- [ ] Task 4.4.2: 验证测试数据量
- [ ] Task 4.4.3: 验证数据关系正确
- [ ] Task 4.4.4: 检查数据一致性

### Task 4.5: 生成测试报告
- [ ] Task 4.5.1: 统计测试通过率
- [ ] Task 4.5.2: 记录失败的测试项
- [ ] Task 4.5.3: 生成性能统计数据
- [ ] Task 4.5.4: 输出测试报告到文件
- [ ] Task 4.5.5: 在控制台显示测试摘要

## Task 5: 日志和监控

### Task 5.1: 配置日志系统
- [ ] Task 5.1.1: 创建日志目录 (logs/)
- [ ] Task 5.1.2: 初始化日志文件
- [ ] Task 5.1.3: 配置日志级别 (INFO, WARN, ERROR)
- [ ] Task 5.1.4: 配置日志格式 (时间戳、级别、消息)

### Task 5.2: 实现日志记录
- [ ] Task 5.2.1: 记录脚本启动信息
- [ ] Task 5.2.2: 记录环境检查结果
- [ ] Task 5.2.3: 记录编译过程和结果
- [ ] Task 5.2.4: 记录服务启动过程
- [ ] Task 5.2.5: 记录测试结果
- [ ] Task 5.2.6: 记录错误和警告信息

### Task 5.3: 控制台输出优化
- [ ] Task 5.3.1: 使用颜色区分信息类型
  - 绿色：成功
  - 黄色：警告/进行中
  - 红色：错误
  - 青色：信息
- [ ] Task 5.3.2: 显示进度条
- [ ] Task 5.3.3: 显示阶段标题和分隔符
- [ ] Task 5.3.4: 显示时间戳
- [ ] Task 5.3.5: 显示统计摘要

### Task 5.4: 进程监控
- [ ] Task 5.4.1: 监控后端进程状态
- [ ] Task 5.4.2: 监控前端进程状态
- [ ] Task 5.4.3: 检测进程异常退出
- [ ] Task 5.4.4: 提供停止脚本功能

## Task 6: 错误处理和恢复

### Task 6.1: 错误分类
- [ ] Task 6.1.1: 定义致命错误 (必须停止)
- [ ] Task 6.1.2: 定义严重错误 (影响功能)
- [ ] Task 6.1.3: 定义警告 (不影响启动)
- [ ] Task 6.1.4: 定义信息 (仅记录)

### Task 6.2: 错误处理策略
- [ ] Task 6.2.1: 环境检查失败 → 停止执行
- [ ] Task 6.2.2: 编译失败 → 尝试继续 (如仅非 CRM 模块)
- [ ] Task 6.2.3: 后端启动失败 → 重试 (最多 3 次)
- [ ] Task 6.2.4: 前端启动失败 → 重试 (最多 3 次)
- [ ] Task 6.2.5: 测试失败 → 记录并继续

### Task 6.3: 恢复机制
- [ ] Task 6.3.1: 实现服务重启功能
- [ ] Task 6.3.2: 提供回滚选项
- [ ] Task 6.3.3: 保存错误现场信息
- [ ] Task 6.3.4: 生成错误报告

## Task 7: 文档和使用说明

### Task 7.1: 创建使用说明
- [ ] Task 7.1.1: 编写脚本参数说明
- [ ] Task 7.1.2: 提供使用示例
- [ ] Task 7.1.3: 说明前置条件
- [ ] Task 7.1.4: 列出常见问题

### Task 7.2: 创建故障排查指南
- [ ] Task 7.2.1: 编译失败排查
- [ ] Task 7.2.2: 启动失败排查
- [ ] Task 7.2.3: 测试失败排查
- [ ] Task 7.2.4: 性能问题排查

## Task 依赖关系

- Task 1 (脚本基础) 是所有任务的基础
- Task 2 (编译自动化) 依赖于 Task 1
- Task 3 (服务启动) 依赖于 Task 2
- Task 4 (功能测试) 依赖于 Task 3
- Task 5 (日志监控) 贯穿所有任务
- Task 6 (错误处理) 贯穿所有任务
- Task 7 (文档) 在所有任务完成后编写
