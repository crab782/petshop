# 后端端口配置修改 - 从8080改为8081

## Overview
- **Summary**: 修改Java后端项目配置，将服务端口从8080调整为8081，并同步更新前端代理配置以确保前后端正确通信
- **Purpose**: 解决端口冲突或特定部署需求，确保前端应用能够正确与运行在8081端口的后端项目进行通信
- **Target Users**: 开发人员、运维人员

## Goals
- [x] 修改后端服务器端口从8080到8081
- [x] 更新前端vite配置的代理目标端口
- [x] 更新前端环境变量中的API基础URL
- [x] 更新CORS配置以支持新端口
- [x] 验证配置修改后前后端连接正常

## Non-Goals (Out of Scope)
- 不修改业务逻辑代码
- 不新增功能
- 不修改数据库配置

## Background & Context
当前项目后端服务运行在8080端口，前端通过Vite代理转发API请求到该端口。根据用户需求，需要将后端端口改为8081，并确保前端正确连接。

## Functional Requirements
- **FR-1**: 修改后端application.yml的server.port为8081
- **FR-2**: 修改前端vite.config.ts的代理target为8081
- **FR-3**: 修改前端.env.development的VITE_API_BASE_URL为8081
- **FR-4**: 更新后端CORS配置确保跨域正常

## Non-Functional Requirements
- **NFR-1**: 修改后API响应时间不超过100ms
- **NFR-2**: 配置修改后需通过验证测试

## Constraints
- **Technical**: Spring Boot 3.2.0, Vue 3 + Vite 8.x
- **Dependencies**: 需要重启开发服务器使配置生效

## Assumptions
- 8081端口未被其他服务占用
- 前端开发服务器运行在5173端口

## Acceptance Criteria

### AC-1: 后端端口修改
- **Given**: 后端服务启动
- **When**: 查看服务日志
- **Then**: 服务应在8081端口启动
- **Verification**: `programmatic`

### AC-2: 前端代理配置修改
- **Given**: 前端开发服务器启动
- **When**: 发送API请求
- **Then**: 请求应被正确转发到后端8081端口
- **Verification**: `programmatic`

### AC-3: CORS配置正确
- **Given**: 前端发送跨域请求
- **When**: 请求到达后端
- **Then**: 应返回正确的CORS响应头
- **Verification**: `programmatic`

## Open Questions
- [x] 已确认所有配置修改点