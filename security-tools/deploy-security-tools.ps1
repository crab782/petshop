# =============================================================================
# 安全工具部署脚本 (PowerShell 版本)
# 用于部署 OWASP ZAP 和 SonarQube 安全扫描工具
# =============================================================================

#Requires -RunAsAdministrator

$ErrorActionPreference = "Stop"

# 配置变量
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ComposeFile = Join-Path $ScriptDir "docker-compose.yml"
$ProjectName = "petshop-security"

# 颜色定义
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# 检查 Docker 是否安装
function Test-DockerInstalled {
    Write-Info "检查 Docker 环境..."
    
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Error-Custom "Docker 未安装，请先安装 Docker Desktop"
        exit 1
    }
    
    if (-not (Get-Command docker-compose -ErrorAction SilentlyContinue) -and 
        -not (docker compose version -ErrorAction SilentlyContinue)) {
        Write-Error-Custom "Docker Compose 未安装，请先安装 Docker Desktop"
        exit 1
    }
    
    Write-Success "Docker 环境检查通过"
}

# 检查 Docker 是否运行
function Test-DockerRunning {
    Write-Info "检查 Docker 服务是否运行..."
    
    try {
        $null = docker info 2>&1
        Write-Success "Docker 服务运行正常"
    } catch {
        Write-Error-Custom "Docker 服务未运行，请启动 Docker Desktop"
        exit 1
    }
}

# 停止并清理现有容器
function Stop-Containers {
    Write-Info "停止并清理现有容器..."
    
    Set-Location $ScriptDir
    
    if (docker compose -p $ProjectName ps -q) {
        docker compose -p $ProjectName down
        Write-Success "已停止并清理现有容器"
    } else {
        Write-Warning "未发现运行中的容器"
    }
}

# 拉取最新镜像
function Pull-Images {
    Write-Info "拉取最新 Docker 镜像..."
    
    Set-Location $ScriptDir
    
    docker compose -p $ProjectName pull
    
    Write-Success "镜像拉取完成"
}

# 启动服务
function Start-Services {
    Write-Info "启动安全工具服务..."
    
    Set-Location $ScriptDir
    
    docker compose -p $ProjectName up -d
    
    Write-Success "服务启动完成"
}

# 等待服务就绪
function Wait-For-Services {
    Write-Info "等待服务启动..."
    
    $maxAttempts = 30
    
    # 等待 PostgreSQL
    Write-Info "等待 PostgreSQL 启动..."
    $attempt = 1
    while ($attempt -le $maxAttempts) {
        $result = docker exec sonar-postgresql pg_isready -U sonar -d sonarqube 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Success "PostgreSQL 已就绪"
            break
        }
        
        Write-Progress -Activity "等待 PostgreSQL 启动" -Status "$attempt/$maxAttempts" -PercentComplete (($attempt / $maxAttempts) * 100)
        Start-Sleep -Seconds 5
        $attempt++
    }
    
    if ($attempt -gt $maxAttempts) {
        Write-Error-Custom "PostgreSQL 启动超时"
        return $false
    }
    
    # 等待 SonarQube
    Write-Info "等待 SonarQube 启动..."
    $attempt = 1
    while ($attempt -le $maxAttempts) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:9000/api/system/health" -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                Write-Success "SonarQube 已就绪"
                break
            }
        } catch {
            # Ignore errors, keep trying
        }
        
        Write-Progress -Activity "等待 SonarQube 启动" -Status "$attempt/$maxAttempts" -PercentComplete (($attempt / $maxAttempts) * 100)
        Start-Sleep -Seconds 10
        $attempt++
    }
    
    if ($attempt -gt $maxAttempts) {
        Write-Error-Custom "SonarQube 启动超时"
        return $false
    }
    
    # 等待 OWASP ZAP
    Write-Info "等待 OWASP ZAP 启动..."
    $attempt = 1
    while ($attempt -le $maxAttempts) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:8080" -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                Write-Success "OWASP ZAP 已就绪"
                break
            }
        } catch {
            # Ignore errors, keep trying
        }
        
        Write-Progress -Activity "等待 OWASP ZAP 启动" -Status "$attempt/$maxAttempts" -PercentComplete (($attempt / $maxAttempts) * 100)
        Start-Sleep -Seconds 5
        $attempt++
    }
    
    if ($attempt -gt $maxAttempts) {
        Write-Error-Custom "OWASP ZAP 启动超时"
        return $false
    }
    
    Write-Success "所有服务已就绪"
    return $true
}

# 显示服务状态
function Show-Status {
    Write-Info "服务状态:"
    
    Set-Location $ScriptDir
    
    docker compose -p $ProjectName ps
}

# 显示访问信息
function Show-AccessInfo {
    Write-Host ""
    Write-Host "=====================================================================" -ForegroundColor Green
    Write-Host "安全工具部署完成!" -ForegroundColor Green
    Write-Host "=====================================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "OWASP ZAP:" -ForegroundColor Cyan
    Write-Host "  访问地址：http://localhost:8080"
    Write-Host "  API 端口：8090"
    Write-Host "  说明：Web 应用安全扫描器"
    Write-Host ""
    Write-Host "SonarQube:" -ForegroundColor Cyan
    Write-Host "  访问地址：http://localhost:9000"
    Write-Host "  默认账号：admin"
    Write-Host "  默认密码：admin (首次登录需修改)"
    Write-Host "  说明：代码质量管理平台"
    Write-Host ""
    Write-Host "=====================================================================" -ForegroundColor Yellow
    Write-Host "常用命令:" -ForegroundColor Yellow
    Write-Host "  查看状态：docker compose -p $ProjectName ps"
    Write-Host "  停止服务：docker compose -p $ProjectName down"
    Write-Host "  重启服务：docker compose -p $ProjectName restart"
    Write-Host "  查看日志：docker compose -p $ProjectName logs -f [服务名]"
    Write-Host "  清理数据：docker compose -p $ProjectName down -v"
    Write-Host "====================================================================="
    Write-Host ""
}

# 主函数
function Main {
    param(
        [Parameter(Position=0)]
        [ValidateSet("deploy", "start", "stop", "restart", "status", "clean")]
        [string]$Command = "deploy"
    )
    
    Write-Host "=====================================================================" 
    Write-Host "  宠物服务平台 - 安全工具部署脚本"
    Write-Host "====================================================================="
    Write-Host ""
    
    # 检查环境
    Test-DockerInstalled
    Test-DockerRunning
    
    # 执行命令
    switch ($Command) {
        "deploy" {
            Write-Info "开始部署安全工具..."
            Stop-Containers
            Pull-Images
            Start-Services
            
            if (Wait-For-Services) {
                Show-Status
                Show-AccessInfo
            }
        }
        "start" {
            Write-Info "启动服务..."
            Start-Services
            
            if (Wait-For-Services) {
                Show-Status
                Show-AccessInfo
            }
        }
        "stop" {
            Write-Info "停止服务..."
            Stop-Containers
            Write-Success "服务已停止"
        }
        "restart" {
            Write-Info "重启服务..."
            Stop-Containers
            Start-Services
            
            if (Wait-For-Services) {
                Show-Status
                Show-AccessInfo
            }
        }
        "status" {
            Show-Status
        }
        "clean" {
            Write-Warning "清理所有数据和容器..."
            Stop-Containers
            Set-Location $ScriptDir
            docker compose -p $ProjectName down -v
            Write-Success "清理完成"
        }
    }
}

# 执行主函数
$command = $args[0]
if (-not $command) {
    $command = "deploy"
}

Main -Command $command
