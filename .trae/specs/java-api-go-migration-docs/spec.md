# Java后端API技术文档生成规格

## 目标

为宠物服务平台的Java后端项目生成详细的技术文档，以支持从Java技术栈迁移至Go技术栈。文档需完整记录所有API接口的功能特性、请求参数、响应格式、错误码、认证方式及业务逻辑，确保Go语言重构过程中接口一致性实现。

## 为什么

1. **技术栈迁移需求**: 项目需要从Java(Spring Boot)迁移至Go语言实现
2. **接口一致性保证**: 需要详细文档确保Go版本与Java版本API行为完全一致
3. **开发团队参考**: 为Go开发团队提供完整的技术实现参考
4. **无源码修改原则**: 在不修改任何Java源代码的前提下完成文档生成

## 技术栈信息

### 后端Java技术栈
- **框架**: Spring Boot 3.2.0
- **ORM**: MyBatis-Plus 3.5.5
- **数据库**: MySQL 8.x
- **安全**: Spring Security + JWT
- **API文档**: SpringDoc OpenAPI (Swagger)
- **Java版本**: 17
- **构建工具**: Maven

### 目标Go技术栈
- **框架**: Gin 或 Echo (待定)
- **ORM**: GORM
- **数据库**: MySQL 8.x (保持兼容)
- **安全**: JWT (保持兼容)

## 文档范围

### 需要文档化的API模块

1. **认证管理模块 (Auth)**
   - 用户登录/注册
   - 商家注册
   - 密码重置/修改
   - 验证码发送

2. **用户端API模块 (User)**
   - 个人资料管理
   - 宠物管理
   - 预约管理
   - 订单管理
   - 收货地址管理
   - 评价管理
   - 收藏管理
   - 通知管理
   - 购物车管理

3. **商家端API模块 (Merchant)**
   - 商家资料管理
   - 服务管理
   - 商品管理
   - 预约管理
   - 订单管理
   - 评价管理
   - 分类管理
   - 统计分析
   - 店铺设置

4. **平台端API模块 (Admin)**
   - 用户管理
   - 商家管理
   - 服务/商品管理
   - 评价管理
   - 公告管理
   - 系统设置
   - 活动管理
   - 任务管理

5. **公共API模块 (Public)**
   - 服务查询
   - 商品查询
   - 商家查询
   - 公告查询

6. **搜索API模块 (Search)**
   - 搜索建议
   - 热门关键词
   - 搜索历史

## 文档内容要求

### 每个API端点必须包含

1. **基础信息**
   - 接口路径 (Path)
   - HTTP方法 (Method)
   - 权限要求 (Authentication/Authorization)
   - 接口描述 (Description)

2. **请求规范**
   - 请求参数 (Query/Path/Body)
   - 参数类型 (Type)
   - 是否必填 (Required)
   - 参数说明 (Description)
   - 参数验证规则 (Validation)

3. **响应规范**
   - 响应状态码 (Status Codes)
   - 响应数据结构 (Response Schema)
   - 字段类型和说明 (Field Types & Descriptions)
   - 示例响应 (Example Response)

4. **错误处理**
   - 错误码列表 (Error Codes)
   - 错误消息 (Error Messages)
   - 错误场景说明 (Error Scenarios)

5. **业务逻辑**
   - 接口业务逻辑流程 (Business Logic Flow)
   - 数据流转说明 (Data Flow)
   - 关联实体 (Related Entities)

6. **Go实现参考**
   - 建议的Go路由定义 (Suggested Go Route)
   - 请求/响应结构体定义 (Struct Definitions)
   - 关键实现注意事项 (Implementation Notes)

### 全局文档结构

1. **项目概述**
   - 项目介绍
   - 技术栈对比 (Java vs Go)
   - 架构图

2. **认证与授权**
   - JWT认证机制
   - Token格式和 Claims
   - 权限控制策略

3. **通用规范**
   - API响应统一格式
   - 分页规范
   - 错误处理规范
   - 时间格式规范

4. **数据库实体映射**
   - 所有实体类的字段映射
   - Java类型到Go类型的转换对照表
   - 数据库表结构

5. **DTO完整定义**
   - 所有Request DTO
   - 所有Response DTO
   - 字段类型、验证规则、示例值

## 文档格式标准

- 使用Markdown格式
- 遵循OpenAPI 3.0规范
- 包含代码示例 (Java和Go对照)
- 使用表格展示参数和响应字段
- 包含mermaid流程图描述业务逻辑

## 输出文件结构

```
docs/
├── api/
│   ├── overview.md              # API概述和通用规范
│   ├── endpoints-summary.md     # API端点汇总表
│   ├── auth-api.md              # 认证API文档
│   ├── user-api.md              # 用户端API文档
│   ├── merchant-api.md          # 商家端API文档
│   ├── admin-api.md             # 平台端API文档
│   ├── public-api.md            # 公共API文档
│   └── search-api.md            # 搜索API文档
├── dto/
│   ├── request-dtos.md          # 所有请求DTO定义
│   ├── response-dtos.md         # 所有响应DTO定义
│   └── entity-mappings.md       # 实体映射文档
├── migration/
│   ├── java-to-go-types.md      # 类型转换对照表
│   ├── spring-to-gin-routing.md # 路由映射指南
│   └── implementation-guide.md  # Go实现指南
└── database/
    └── schema.md                # 数据库表结构文档
```

## 质量要求

1. **准确性**: 文档内容必须准确反映Java源代码实现
2. **完整性**: 覆盖所有API端点，不遗漏任何接口
3. **一致性**: 文档格式和术语使用保持一致
4. **可读性**: 结构清晰，易于理解和使用
5. **实用性**: 提供足够的Go实现细节，便于开发参考

## 验收标准

- [x] 所有API端点都有完整的文档
- [x] 每个API包含请求/响应示例
- [x] 包含Java到Go的类型映射表
- [x] 包含数据库实体完整定义
- [x] 包含业务逻辑流程说明
- [x] 文档通过技术评审
