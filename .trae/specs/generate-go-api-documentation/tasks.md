# Java后端API接口文档生成任务列表

## 概述

本任务旨在为Java后端项目生成完整的API技术文档，用于支持Go语言迁移。任务采用子代理并行处理机制以提高效率。

## 任务1: 认证接口分析
- **优先级**: P0
- **依赖**: 无
- **描述**: 分析AuthController.java和AuthApiController.java中的所有认证接口
- **验收标准**: 所有认证接口(注册、登录、登出)已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 1.1 读取AuthController.java，分析4个接口
  - [ ] 1.2 读取AuthApiController.java，分析12+个接口
  - [ ] 1.3 提取请求参数、响应格式、业务逻辑
  - [ ] 1.4 记录JWT认证机制

## 任务2: 用户接口分析
- **优先级**: P0
- **依赖**: 无
- **描述**: 分析UserController.java和UserApiController.java中的所有用户接口
- **验收标准**: 所有用户相关接口已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 2.1 读取UserController.java，分析页面路由接口
  - [ ] 2.2 读取UserApiController.java，分析60+个API接口
  - [ ] 2.3 提取用户资料、宠物、预约、订单、地址、收藏等接口

## 任务3: 商家接口分析
- **优先级**: P0
- **依赖**: 无
- **描述**: 分析MerchantController.java和MerchantApiController.java中的所有商家接口
- **验收标准**: 所有商家相关接口已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 3.1 读取MerchantController.java，分析页面路由接口
  - [ ] 3.2 读取MerchantApiController.java，分析60+个API接口
  - [ ] 3.3 提取商家资料、服务、商品、预约、订单、评价等接口

## 任务4: 管理员接口分析
- **优先级**: P0
- **依赖**: 无
- **描述**: 分析AdminController.java和AdminApiController.java中的所有管理员接口
- **验收标准**: 所有管理员相关接口已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 4.1 读取AdminController.java，分析页面路由接口
  - [ ] 4.2 读取AdminApiController.java，分析30+个API接口
  - [ ] 4.3 提取用户管理、商家审核、服务商品管理、公告等接口

## 任务5: 公共接口分析
- **优先级**: P1
- **依赖**: 无
- **描述**: 分析PublicApiController.java和SearchApiController.java中的公共接口
- **验收标准**: 所有公共接口已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 5.1 读取PublicApiController.java
  - [ ] 5.2 读取SearchApiController.java
  - [ ] 5.3 提取公告、商家列表、服务列表、商品列表、搜索等接口

## 任务6: 业务控制器分析
- **优先级**: P1
- **依赖**: 无
- **描述**: 分析ProductController、ServiceController、CartController、AnnouncementApiController、HomeController、RedisLockController
- **验收标准**: 所有业务接口已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 6.1 读取ProductController.java
  - [ ] 6.2 读取ServiceController.java
  - [ ] 6.3 读取CartController.java
  - [ ] 6.4 读取AnnouncementApiController.java
  - [ ] 6.5 读取HomeController.java
  - [ ] 6.6 读取RedisLockController.java

## 任务7: 数据传输对象(DTO)分析
- **优先级**: P1
- **依赖**: 任务1-6
- **描述**: 分析所有DTO类，提取字段定义和验证规则
- **验收标准**: 所有DTO已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 7.1 分析认证相关DTO (LoginRequest, RegisterRequest, JwtResponseDTO等)
  - [ ] 7.2 分析用户相关DTO (UserDTO, PetDTO, AppointmentDTO等)
  - [ ] 7.3 分析商家相关DTO (MerchantDTO, ServiceDTO, ProductDTO等)
  - [ ] 7.4 分析订单相关DTO (ProductOrderDTO, OrderItemDTO等)
  - [ ] 7.5 分析通用DTO (ApiResponse, PageResponse等)

## 任务8: 安全配置分析
- **优先级**: P1
- **依赖**: 任务1-6
- **描述**: 分析Spring Security配置和JWT实现
- **验收标准**: 安全机制已完整记录
- **状态**: pending
- **子任务**:
  - [ ] 8.1 分析JWT过滤器配置
  - [ ] 8.2 分析密码加密方式
  - [ ] 8.3 分析角色和权限定义
  - [ ] 8.4 分析认证流程

## 任务9: 错误码整理
- **优先级**: P1
- **依赖**: 任务1-6
- **描述**: 整理所有业务错误码和HTTP状态码映射
- **验收标准**: 错误码文档完整
- **状态**: pending
- **子任务**:
  - [ ] 9.1 提取全局异常处理器中的错误码
  - [ ] 9.2 整理业务错误码定义
  - [ ] 9.3 整理HTTP状态码映射

## 任务10: 生成完整API文档
- **优先级**: P0
- **依赖**: 任务1-9
- **描述**: 整合所有分析结果，生成完整的Markdown格式API文档
- **验收标准**: 文档完整、准确、可用于Go开发
- **状态**: pending
- **子任务**:
  - [ ] 10.1 整合认证接口文档
  - [ ] 10.2 整合用户接口文档
  - [ ] 10.3 整合商家接口文档
  - [ ] 10.4 整合管理员接口文档
  - [ ] 10.5 整合公共接口文档
  - [ ] 10.6 整合业务接口文档
  - [ ] 10.7 整合DTO定义
  - [ ] 10.8 整合错误码和认证说明

## 任务11: 文档验证
- **优先级**: P1
- **依赖**: 任务10
- **描述**: 验证文档的完整性和准确性
- **验收标准**: 文档通过所有验证检查
- **状态**: pending
- **子任务**:
  - [ ] 11.1 接口覆盖率检查
  - [ ] 11.2 参数完整性检查
  - [ ] 11.3 响应示例检查
  - [ ] 11.4 错误码检查

## 并行处理策略

为提高效率，以下任务可并行执行：
- 任务1、2、3、4、5、6 可并行处理
- 任务7、8、9 可在对应API分析后并行处理
- 任务10 依赖所有分析任务完成后执行
- 任务11 依赖任务10完成后执行

## 文件位置

- 源文件目录: e:\g\petshop\src\main\java\com\petshop\controller\
- DTO目录: e:\g\petshop\src\main\java\com\petshop\dto\
- 输出文档: e:\g\petshop\docs\api-documentation-go.md
