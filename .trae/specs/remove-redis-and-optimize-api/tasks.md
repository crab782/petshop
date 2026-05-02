# 后端 Redis 移除和 API 优化任务列表

## 第一阶段：Redis 组件移除（并行执行）

- [ ] **Task 1: 移除 Redis 依赖**
  - [ ] 从 pom.xml 中移除 spring-boot-starter-data-redis 依赖
  - [ ] 从 pom.xml 中移除 jedis 或 lettuce 依赖
  - [ ] 移除其他 Redis 相关依赖
  - [ ] 验证依赖移除成功

- [ ] **Task 2: 移除 Redis 配置**
  - [ ] 从 application.yml 中移除 Redis 配置
  - [ ] 删除 RedisConfig.java 配置类
  - [ ] 移除 Redis 相关的属性配置
  - [ ] 清理测试配置文件中的 Redis 配置

- [ ] **Task 3: 移除 Redis 工具类**
  - [ ] 删除 RedisLockUtil.java
  - [ ] 删除 CacheUtil.java（Redis 版本）
  - [ ] 删除 RedisCacheMetrics.java
  - [ ] 删除其他 Redis 工具类

- [ ] **Task 4: 移除 Redis Controller**
  - [ ] 删除 RedisLockController.java
  - [ ] 移除其他 Redis 相关的 Controller

- [ ] **Task 5: 移除 Redis Service 实现**
  - [ ] 修改 BiCacheServiceImpl.java（移除 Redis 依赖）
  - [ ] 修改 ApiGatewayServiceImpl.java（移除 Redis 依赖）
  - [ ] 修改 RiskContentServiceImpl.java（移除 Redis 依赖）
  - [ ] 修改其他使用 Redis 的 Service

- [ ] **Task 6: 移除 Redis 拦截器和组件**
  - [ ] 修改 ApiRateLimiter.java（移除 Redis 依赖）
  - [ ] 修改 ApiRateLimitInterceptor.java（移除 Redis 依赖）
  - [ ] 修改 ApiAuditInterceptor.java（移除 Redis 依赖）
  - [ ] 移除其他 Redis 相关组件

## 第二阶段：替代方案实现（并行执行）

- [ ] **Task 7: 实现内存缓存**
  - [ ] 添加 Caffeine Cache 依赖
  - [ ] 创建 CacheConfig.java 配置类
  - [ ] 实现 CacheService 接口
  - [ ] 替换所有 Redis 缓存调用

- [ ] **Task 8: 实现内存限流**
  - [ ] 添加 Guava 或 Bucket4j 依赖
  - [ ] 创建 RateLimitService 实现
  - [ ] 替换所有 Redis 限流调用
  - [ ] 测试限流功能

- [ ] **Task 9: 实现分布式锁替代方案**
  - [ ] 使用数据库乐观锁实现
  - [ ] 创建 LockService 接口
  - [ ] 实现 DatabaseLockServiceImpl
  - [ ] 替换所有 Redis 分布式锁调用

- [ ] **Task 10: 实现会话管理替代方案**
  - [ ] 使用 JWT 实现无状态会话
  - [ ] 或使用数据库存储会话
  - [ ] 修改认证授权逻辑
  - [ ] 测试会话管理功能

## 第三阶段：API 接口优化（并行执行）

- [ ] **Task 11: 优化 Controller 层**
  - [ ] 统一 API 响应格式
  - [ ] 改进错误处理
  - [ ] 添加参数验证
  - [ ] 优化返回数据结构

- [ ] **Task 12: 优化 Service 层**
  - [ ] 重构业务逻辑
  - [ ] 提取公共方法
  - [ ] 改进异常处理
  - [ ] 添加事务管理

- [ ] **Task 13: 优化数据库查询**
  - [ ] 分析慢查询
  - [ ] 添加必要的索引
  - [ ] 优化 SQL 语句
  - [ ] 实现查询缓存

- [ ] **Task 14: 优化性能**
  - [ ] 实现批量操作
  - [ ] 添加异步处理
  - [ ] 优化数据传输
  - [ ] 减少不必要的查询

## 第四阶段：测试和验证

- [ ] **Task 15: 单元测试**
  - [ ] 编写缓存服务测试
  - [ ] 编写限流服务测试
  - [ ] 编写锁服务测试
  - [ ] 编写 API 接口测试

- [ ] **Task 16: 集成测试**
  - [ ] 测试缓存功能
  - [ ] 测试限流功能
  - [ ] 测试分布式锁功能
  - [ ] 测试 API 接口功能

- [ ] **Task 17: 性能测试**
  - [ ] 测试缓存性能
  - [ ] 测试 API 响应时间
  - [ ] 测试并发性能
  - [ ] 生成性能报告

- [ ] **Task 18: 编译和启动验证**
  - [ ] 运行 mvn clean compile
  - [ ] 运行 mvn spring-boot:run
  - [ ] 验证应用启动成功
  - [ ] 验证无 Redis 相关错误

## 任务依赖关系

- Task 7-10 依赖于 Task 1-6（先移除 Redis 才能实现替代方案）
- Task 11-14 可以与 Task 7-10 并行执行
- Task 15-18 依赖于所有前置任务完成

## 并行执行策略

以下任务组可以并行执行：
- **组 1**: Task 1-6（Redis 移除任务可并行）
- **组 2**: Task 7-10（替代方案实现可并行）
- **组 3**: Task 11-14（API 优化可并行）
- **组 4**: Task 15-18（测试验证可并行）
