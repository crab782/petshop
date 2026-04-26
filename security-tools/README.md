# 安全工具部署

本目录包含宠物服务平台的安全扫描工具部署配置，包括 OWASP ZAP 和 SonarQube。

## 快速开始

### Windows (PowerShell)

```powershell
# 部署并启动所有服务
.\deploy-security-tools.ps1 deploy

# 查看状态
.\deploy-security-tools.ps1 status

# 停止服务
.\deploy-security-tools.ps1 stop
```

### Linux/macOS (Bash)

```bash
# 添加执行权限
chmod +x deploy-security-tools.sh

# 部署并启动所有服务
./deploy-security-tools.sh deploy

# 查看状态
./deploy-security-tools.sh status

# 停止服务
./deploy-security-tools.sh stop
```

## 访问地址

部署完成后，访问以下地址：

- **OWASP ZAP**: http://localhost:8080
  - Web 应用安全扫描器
  - API 端口：8090

- **SonarQube**: http://localhost:9000
  - 代码质量管理平台
  - 默认账号：`admin`
  - 默认密码：`admin` (首次登录需修改)

## 文件说明

```
security-tools/
├── docker-compose.yml           # Docker Compose 配置文件
├── deploy-security-tools.sh     # Bash 部署脚本
├── deploy-security-tools.ps1    # PowerShell 部署脚本
├── SECURITY_TOOLS_DEPLOYMENT.md # 详细部署文档
├── ZAP_QUICKSTART.md            # OWASP ZAP 使用指南
├── SONARQUBE_QUICKSTART.md      # SonarQube 使用指南
├── scan-all-sites.sh            # 一键扫描脚本 (示例)
├── .env.example                 # 环境变量示例
└── .gitignore                   # Git 忽略配置
```

## 系统要求

- **CPU**: 4 核心 (推荐 8 核心)
- **内存**: 4GB (推荐 8GB)
- **磁盘**: 10GB 可用空间
- **软件**: Docker Desktop 4.0+

## 主要功能

### OWASP ZAP

- ✅ 自动化 Web 应用安全扫描
- ✅ 被动和主动扫描
- ✅ API 安全测试
- ✅ 漏洞检测
- ✅ 渗透测试工具
- ✅ 报告生成

### SonarQube

- ✅ 代码异味检测
- ✅ Bug 检测
- ✅ 安全漏洞检测
- ✅ 代码覆盖率分析
- ✅ 技术债务管理
- ✅ 质量阈控制

## 常用命令

```powershell
# 查看服务状态
docker compose -p petshop-security ps

# 查看日志
docker compose -p petshop-security logs -f

# 重启服务
docker compose -p petshop-security restart

# 停止服务
docker compose -p petshop-security down

# 清理所有数据
docker compose -p petshop-security down -v
```

## 使用示例

### OWASP ZAP 扫描

```bash
# 扫描用户端
docker run -t --rm \
  -v $(pwd):/zap/wrk/:rw \
  owasp/zap2docker-stable zap-baseline.py \
  -t http://localhost:5173 \
  -r user-scan-report.html
```

### SonarQube 扫描

```bash
# 进入后端项目目录
cd ../

# 运行 Maven 扫描
mvn clean verify sonar:sonar \
  -Dsonar.projectKey=petshop-backend \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.login=admin \
  -Dsonar.password=your-password
```

## 文档链接

- [详细部署文档](SECURITY_TOOLS_DEPLOYMENT.md)
- [OWASP ZAP 使用指南](ZAP_QUICKSTART.md)
- [SonarQube 使用指南](SONARQUBE_QUICKSTART.md)

## 注意事项

1. **首次使用**: SonarQube 首次登录必须修改默认密码
2. **资源占用**: 这些工具会占用一定系统资源，建议在不使用时停止
3. **数据持久化**: 数据存储在 Docker volumes 中，清理时注意备份
4. **网络安全**: 生产环境请配置 HTTPS 和访问控制

## 故障排查

### 服务启动失败

```powershell
# 查看日志
docker compose -p petshop-security logs

# 检查端口占用
netstat -ano | findstr :8080
netstat -ano | findstr :9000
```

### SonarQube 启动慢

SonarQube 首次启动需要 2-5 分钟，请耐心等待。可以通过以下命令查看启动进度：

```powershell
docker logs -f sonarqube
```

## 相关资源

- [OWASP ZAP 官网](https://www.zaproxy.org/)
- [SonarQube 官网](https://www.sonarqube.org/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [SonarQube 规则](https://rules.sonarsource.com/)

## 许可证

- OWASP ZAP: Apache 2.0
- SonarQube: LGPL-3.0

---

**维护团队**: 宠物服务平台开发团队  
**最后更新**: 2026-04-26
