# 测试快速执行指南

## 前置条件检查清单

在运行测试之前，请确保以下条件已满足：

### 1. 后端服务
```powershell
# 检查后端服务是否运行
curl http://localhost:8080/api/health

# 如果未运行，启动后端服务
cd e:\g\petshop
.\mvnw spring-boot:run
```

### 2. 数据库服务
```powershell
# 检查 MySQL 服务状态
Get-Service MySQL80

# 如果未运行，启动 MySQL 服务
net start MySQL80

# 验证数据库连接
mysql -u root -p123456 -e "SELECT 1"
```

### 3. Redis 服务（可选）
```powershell
# 检查 Redis 服务状态
Get-Service Redis

# 测试 Redis 连接
redis-cli ping
```

### 4. 测试数据库准备
```powershell
# 创建测试数据库（如果不存在）
mysql -u root -p123456 -e "CREATE DATABASE IF NOT EXISTS cg_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"

# 导入测试数据
mysql -u root -p123456 cg_test < migrations/init_database.sql
```

## 快速测试命令

### 运行所有测试
```powershell
cd e:\g\petshop
pytest tests/ -v
```

### 运行特定类型测试
```powershell
# 单元测试
pytest tests/unit/ -v

# 集成测试
pytest tests/integration/ -v

# 安全测试
pytest tests/security/ -v

# 性能测试
pytest tests/performance/ -v
```

### 运行特定测试文件
```powershell
# 用户 API 测试
pytest tests/unit/test_user_api.py -v

# 认证 API 测试
pytest tests/unit/test_auth_api.py -v

# 订单 API 测试
pytest tests/unit/test_order_api.py -v
```

### 运行特定测试类或方法
```powershell
# 运行特定测试类
pytest tests/unit/test_user_api.py::TestUserAPI -v

# 运行特定测试方法
pytest tests/unit/test_user_api.py::TestUserAPI::test_get_user_info -v
```

### 使用标记运行测试
```powershell
# 运行所有标记为 auth 的测试
pytest tests/ -v -m auth

# 运行所有标记为 api 的测试
pytest tests/ -v -m api

# 运行所有标记为 db 的测试
pytest tests/ -v -m db

# 运行所有标记为 slow 的测试
pytest tests/ -v -m slow
```

## 生成测试报告

### HTML 报告
```powershell
# 生成独立的 HTML 报告
pytest tests/ --html=test-reports/report.html --self-contained-html

# 查看报告
start test-reports/report.html
```

### Allure 报告
```powershell
# 生成 Allure 结果
pytest tests/ --alluredir=test-reports/allure

# 查看 Allure 报告（浏览器）
allure serve test-reports/allure

# 生成静态报告
allure generate test-reports/allure -o allure-report --clean
start allure-report/index.html
```

### 覆盖率报告
```powershell
# 生成 HTML 覆盖率报告
pytest tests/ --cov=src --cov-report=html:coverage-reports/html

# 查看覆盖率报告
start coverage-reports/html/index.html

# 生成 XML 覆盖率报告（用于 CI/CD）
pytest tests/ --cov=src --cov-report=xml:coverage-reports/coverage.xml

# 在终端显示覆盖率
pytest tests/ --cov=src --cov-report=term-missing
```

### JUnit XML 报告
```powershell
# 生成 JUnit XML 报告
pytest tests/ --junitxml=test-reports/junit.xml
```

## 调试测试

### 详细输出
```powershell
# 显示详细日志
pytest tests/ -v -s

# 显示局部变量
pytest tests/ -v --showlocals

# 显示打印输出
pytest tests/ -v -s --tb=long
```

### 失败调试
```powershell
# 失败后立即进入调试器
pytest tests/ -x --pdb

# 遇到错误进入调试器
pytest tests/ --pdb

# 重新运行上次失败的测试
pytest tests/ --lf
```

### 性能分析
```powershell
# 显示最慢的 10 个测试
pytest tests/ -v --durations=10

# 显示所有测试的执行时间
pytest tests/ -v --durations=0
```

## 测试数据管理

### 初始化测试数据
```powershell
# 运行初始化脚本
python tests/scripts/init_test_db.py

# 清理测试数据
python tests/testdata/data_cleanup.py

# 构建测试数据
python tests/testdata/data_builder.py
```

### 使用 Fixtures
```python
# 在测试中使用 fixtures
from tests.fixtures.user_fixtures import user_factory
from tests.fixtures.order_fixtures import order_factory

def test_something(user_factory):
    user = user_factory.create()
    # 测试代码
```

## 常见问题解决

### 问题 1: 后端服务连接失败

**错误**: `ConnectionRefusedError: [WinError 10061]`

**解决方案**:
```powershell
# 1. 检查后端服务是否运行
netstat -ano | findstr :8080

# 2. 启动后端服务
cd e:\g\petshop
.\mvnw spring-boot:run

# 3. 验证服务健康状态
curl http://localhost:8080/api/health
```

### 问题 2: 代理连接失败

**错误**: `ProxyError: HTTPConnectionPool(host='127.0.0.1', port=7897)`

**解决方案**:
```powershell
# 方案 1: 关闭代理
$env:HTTP_PROXY=""
$env:HTTPS_PROXY=""

# 方案 2: 启动代理服务
# 启动你的代理软件

# 方案 3: 修改测试配置
# 编辑 tests/utils.py，移除代理配置
```

### 问题 3: 数据库连接失败

**错误**: `Can't connect to MySQL server`

**解决方案**:
```powershell
# 1. 检查 MySQL 服务状态
Get-Service MySQL80

# 2. 启动 MySQL 服务
net start MySQL80

# 3. 验证数据库连接
mysql -u root -p123456 -e "SHOW DATABASES"

# 4. 创建测试数据库
mysql -u root -p123456 -e "CREATE DATABASE IF NOT EXISTS cg_test"
```

### 问题 4: 测试跳过过多

**原因**: 后端服务未运行或配置错误

**解决方案**:
```powershell
# 1. 确保所有服务运行
# - 后端 Spring Boot 服务
# - MySQL 数据库
# - Redis 缓存（可选）

# 2. 检查测试配置
cat tests/config.py

# 3. 设置环境变量
$env:API_BASE_URL="http://localhost:8080"
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="root"
$env:DB_PASSWORD="123456"
$env:DB_NAME="cg_test"

# 4. 重新运行测试
pytest tests/unit/ -v
```

### 问题 5: 测试超时

**错误**: `TimeoutError` 或测试执行时间过长

**解决方案**:
```powershell
# 1. 增加超时时间
pytest tests/ -v --timeout=60

# 2. 跳过慢速测试
pytest tests/ -v -m "not slow"

# 3. 并行执行测试
pytest tests/ -v -n auto
```

## 环境变量配置

### 开发环境
```powershell
$env:API_BASE_URL="http://localhost:8080"
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="root"
$env:DB_PASSWORD="123456"
$env:DB_NAME="cg_test"
$env:TEST_ENV="dev"
```

### 测试环境
```powershell
$env:API_BASE_URL="http://test-api.pet-service.com"
$env:DB_HOST="test-db.pet-service.com"
$env:DB_PORT="3306"
$env:DB_USER="test_user"
$env:DB_PASSWORD="test_password"
$env:DB_NAME="petshop_test"
$env:TEST_ENV="test"
```

### CI/CD环境
```powershell
$env:API_BASE_URL="http://localhost:8080"
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="root"
$env:DB_PASSWORD="root"
$env:DB_NAME="test_db"
$env:TEST_ENV="ci"
$env:PYTEST_ADDOPTS="-v --tb=short --junitxml=test-reports/junit.xml"
```

## 测试配置文件

### pytest.ini
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = 
    -v
    --tb=short
    --strict-markers
    --disable-warnings
    --cov=tests
    --cov-report=html
    --html=test-reports/report.html
    --junitxml=test-reports/junit.xml
```

### conftest.py
```python
# 全局 fixtures 配置
import pytest

@pytest.fixture(scope="session")
def test_config():
    return {
        "api_base_url": "http://localhost:8080",
        "timeout": 30,
    }
```

## 最佳实践

### 1. 测试编写规范
- 使用描述性的测试名称
- 每个测试只测试一个功能点
- 使用 fixtures 管理测试数据
- 添加适当的断言
- 编写清晰的测试文档

### 2. 测试数据管理
- 使用工厂模式创建测试数据
- 测试后清理数据
- 使用事务回滚保持数据隔离
- 避免使用生产数据

### 3. 测试执行策略
- 优先执行快速测试
- 慢速测试标记为 slow
- 关键测试优先执行
- 定期执行完整测试套件

### 4. 测试报告分析
- 关注失败测试
- 分析跳过测试原因
- 监控测试覆盖率
- 跟踪测试执行时间

## 有用的命令别名

### PowerShell 别名
```powershell
# 添加测试别名
Set-Alias -Name test -Value pytest
Set-Alias -Name testunit -Value "pytest tests/unit/"
Set-Alias -Name testint -Value "pytest tests/integration/"
Set-Alias -Name testsec -Value "pytest tests/security/"

# 添加报告生成别名
Set-Alias -Name testreport -Value "pytest --html=test-reports/report.html --self-contained-html"
Set-Alias -Name testcov -Value "pytest --cov=src --cov-report=html"
```

### 快速执行脚本
```powershell
# 创建测试脚本 test.ps1
@"
param(
    [string]$Type = "all"
)

switch ($Type) {
    "unit" { pytest tests/unit/ -v }
    "integration" { pytest tests/integration/ -v }
    "security" { pytest tests/security/ -v }
    "all" { pytest tests/ -v }
    default { Write-Host "Unknown test type" }
}
"@
```

## 参考资源

### 文档
- [pytest 官方文档](https://docs.pytest.org/)
- [测试指南](TESTING_GUIDE.md)
- [综合测试报告](reports/COMPREHENSIVE_TEST_REPORT.md)
- [测试执行摘要](reports/TEST_EXECUTION_SUMMARY.md)

### 工具
- [Allure 报告系统](https://docs.qameta.io/allure/)
- [pytest-cov](https://pytest-cov.readthedocs.io/)
- [pytest-html](https://github.com/pytest-dev/pytest-html)
- [Locust 性能测试](https://locust.io/)

---

**最后更新**: 2026-05-06  
**版本**: 1.0  
**维护者**: 测试团队
