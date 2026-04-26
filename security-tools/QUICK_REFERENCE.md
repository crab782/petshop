# 安全工具部署 - 快速参考卡片

## 一键部署

### Windows PowerShell
```powershell
cd E:\g\petshop\security-tools
.\deploy-security-tools.ps1 deploy
```

### Linux/macOS Bash
```bash
cd /path/to/petshop/security-tools
chmod +x deploy-security-tools.sh
./deploy-security-tools.sh deploy
```

## 访问地址

| 工具 | URL | 默认凭据 | 说明 |
|------|-----|---------|------|
| OWASP ZAP | http://localhost:8080 | 无 | Web 安全扫描器 |
| SonarQube | http://localhost:9000 | admin/admin | 代码质量管理 |

## 常用命令

```powershell
# 查看服务状态
docker compose -p petshop-security ps

# 查看日志
docker compose -p petshop-security logs -f [服务名]

# 停止服务
docker compose -p petshop-security down

# 重启服务
docker compose -p petshop-security restart

# 清理所有数据
docker compose -p petshop-security down -v
```

## 快速扫描

### OWASP ZAP 扫描用户端
```bash
docker run -t --rm \
  -v $(pwd):/zap/wrk/:rw \
  owasp/zap2docker-stable zap-baseline.py \
  -t http://localhost:5173 \
  -r report.html
```

### SonarQube 扫描后端
```bash
cd E:\g\petshop
mvn clean verify sonar:sonar \
  -Dsonar.projectKey=petshop-backend \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.login=admin \
  -Dsonar.password=your-password
```

## 系统要求

- **CPU**: 4 核心 (推荐 8 核心)
- **内存**: 4GB (推荐 8GB)
- **磁盘**: 10GB 可用空间
- **软件**: Docker Desktop 4.0+

## 端口占用

| 端口 | 服务 | 协议 |
|------|------|------|
| 8080 | OWASP ZAP Web | HTTP |
| 8090 | OWASP ZAP API | HTTP |
| 9000 | SonarQube | HTTP |
| 5432 | PostgreSQL | TCP (内部) |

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
首次启动需要 2-5 分钟，耐心等待：
```powershell
docker logs -f sonarqube
```

## 文件清单

```
security-tools/
├── docker-compose.yml           # Docker 配置
├── deploy-security-tools.sh     # Bash 部署脚本
├── deploy-security-tools.ps1    # PowerShell 部署脚本
├── scan-all-sites.sh            # 一键扫描脚本 (Bash)
├── scan-all-sites.ps1           # 一键扫描脚本 (PowerShell)
├── SECURITY_TOOLS_DEPLOYMENT.md # 详细部署文档
├── ZAP_QUICKSTART.md            # ZAP 使用指南
├── SONARQUBE_QUICKSTART.md      # SonarQube 使用指南
├── README.md                    # 项目说明
├── .env.example                 # 环境变量示例
└── .gitignore                   # Git 忽略配置
```

## 安全建议

1. **修改默认密码**: SonarQube 首次登录立即修改
2. **配置 HTTPS**: 生产环境使用反向代理
3. **限制访问**: 配置防火墙规则
4. **定期更新**: 保持镜像最新版本
5. **备份数据**: 定期备份 Docker volumes

## 相关资源

- [完整部署文档](SECURITY_TOOLS_DEPLOYMENT.md)
- [OWASP ZAP 官网](https://www.zaproxy.org/)
- [SonarQube 官网](https://www.sonarqube.org/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)

---

**快速开始**: `.\deploy-security-tools.ps1 deploy`  
**获取帮助**: 查看 [SECURITY_TOOLS_DEPLOYMENT.md](SECURITY_TOOLS_DEPLOYMENT.md)
