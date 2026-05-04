# 代理配置修改实施计划

## [x] Task 1: 修改后端服务器端口配置
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 修改application.yml中的server.port从8080改为8081
  - 更新management.server.port同步为8081
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic` TR-1.1: 启动后端服务，验证服务在8081端口监听

## [x] Task 2: 修改前端Vite代理配置
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 修改vite.config.ts中的proxy.target从8080改为8081
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic` TR-2.1: 启动前端开发服务器，验证API请求被转发到8081端口

## [x] Task 3: 修改前端环境变量配置
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 修改.env.development中的VITE_API_BASE_URL从8080改为8081
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic` TR-3.1: 验证前端API调用使用8081端口

## [x] Task 4: 更新后端CORS配置
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 确认CORS配置允许前端5173端口访问
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `programmatic` TR-4.1: 验证跨域请求返回正确的CORS响应头

## [x] Task 5: 验证配置修改
- **Priority**: P0
- **Depends On**: Task 1, Task 2, Task 3, Task 4
- **Description**: 
  - 重启后端服务验证端口配置
  - 重启前端开发服务器验证代理配置
  - 测试API调用是否正常工作
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3
- **Test Requirements**:
  - `programmatic` TR-5.1: 完整API调用测试
  - `programmatic` TR-5.2: 跨域请求测试