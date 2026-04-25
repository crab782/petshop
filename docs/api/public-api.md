# 公共模块 API文档

## 概述
本文档包含公共模块的所有API接口定义，用于指导Go语言版本的实现。

## 接口列表

### 1. 获取所有服务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/public/services | GetMapping | 获取所有可用的宠物服务列表 | 无 | ResponseEntity<List<Service>> |

### 2. 获取服务详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/public/services/{id} | GetMapping | 根据ID获取指定服务的详细信息 | 路径参数: id (Integer) | ResponseEntity<Service> |

### 3. 获取所有商家

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/public/merchants | GetMapping | 获取所有已审核通过的商家列表 | 无 | ResponseEntity<List<Merchant>> |

### 4. 获取商家详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/public/merchants/{id} | GetMapping | 根据ID获取指定商家的详细信息 | 路径参数: id (Integer) | ResponseEntity<Merchant> |

### 5. 获取商家服务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/public/merchants/{id}/services | GetMapping | 根据商家ID获取该商家提供的所有服务 | 路径参数: id (Integer) | ResponseEntity<List<Service>> |


## 技术实现要点
- 使用标准HTTP方法
- 响应格式统一为JSON
- 错误处理遵循HTTP状态码规范
- 支持Go语言标准库实现
- 认证机制：JWT token
- 权限控制：基于角色的访问控制

生成时间: 2026-04-25 23:36:07