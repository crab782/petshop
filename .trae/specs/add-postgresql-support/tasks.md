# Tasks
- [x] Task 1: 添加 PostgreSQL JDBC 驱动依赖到 pom.xml
  - [x] SubTask 1.1: 在 pom.xml 中添加 PostgreSQL 驱动依赖
  - [x] SubTask 1.2: 验证依赖添加正确

- [x] Task 2: 修改 application.yml 配置支持 PostgreSQL
  - [x] SubTask 2.1: 修改 datasource 配置为 PostgreSQL
  - [x] SubTask 2.2: 修改 HikariCP 连接池配置适配 PostgreSQL
  - [x] SubTask 2.3: 修改 JPA 方言为 PostgreSQLDialect
  - [x] SubTask 2.4: 验证配置正确性

- [x] Task 3: 修改 MybatisPlusConfig 支持 PostgreSQL
  - [x] SubTask 3.1: 修改 DbType 识别逻辑支持 PostgreSQL
  - [x] SubTask 3.2: 修改字段和表格式配置支持 PostgreSQL
  - [x] SubTask 3.3: 验证配置正确性

- [x] Task 4: 修改 ActivitiConfig 支持 PostgreSQL
  - [x] SubTask 4.1: 验证 Activiti 配置支持 PostgreSQL
  - [x] SubTask 4.2: 确保数据库模式更新正确

- [x] Task 5: 验证 PostgreSQL 数据库连接
  - [x] SubTask 5.1: 运行 Maven 编译验证
  - [x] SubTask 5.2: 启动应用测试数据库连接
  - [x] SubTask 5.3: 验证数据库表结构与实体类一致

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 3, Task 4]
