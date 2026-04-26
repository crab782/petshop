################################################################################
# 宠物服务平台部署脚本 (Windows PowerShell)
# Petshop Platform Deployment Script
# 
# 使用方法:
#   .\deploy.ps1 [dev|test|prod] [version]
# 
# 示例:
#   .\deploy.ps1 dev latest
#   .\deploy.ps1 test 1.0.0
#   .\deploy.ps1 prod 1.0.0
################################################################################

[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet('dev', 'test', 'prod')]
    [string]$Env = 'dev',
    
    [Parameter(Position = 1)]
    [string]$Version = 'latest',
    
    [switch]$SkipTests,
    
    [switch]$SkipBackup,
    
    [int]$GrayScale = 100
)

# 错误处理
$ErrorActionPreference = 'Stop'

# 颜色定义
function Write-Info { Write-Host "[INFO] $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - $args" -ForegroundColor Blue }
function Write-Success { Write-Host "[SUCCESS] $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - $args" -ForegroundColor Green }
function Write-Warning { Write-Host "[WARNING] $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - $args" -ForegroundColor Yellow }
function Write-Error { Write-Host "[ERROR] $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') - $args" -ForegroundColor Red }

# 环境变量
$AppName = "petshop"
$AppDir = "E:\petshop"
$BackupDir = Join-Path $AppDir "backup"
$LogDir = Join-Path $AppDir "logs"
$CurrentDir = $PSScriptRoot
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"

# 加载环境配置
function Load-EnvConfig {
    Write-Info "加载${Env}环境配置..."
    
    switch ($Env) {
        'dev' {
            $script:ServerPort = 8080
            $script:DbHost = "localhost"
            $script:DbPort = 3306
            $script:DbName = "petshop_dev"
            $script:DbUser = "root"
            $script:DbPassword = "123456"
            $script:RedisHost = "localhost"
            $script:RedisPort = 6379
            $script:RedisPassword = ""
            $script:LogLevel = "DEBUG"
        }
        'test' {
            $script:ServerPort = 8080
            $script:DbHost = "test-db.pet-service.com"
            $script:DbPort = 3306
            $script:DbName = "petshop_test"
            $script:DbUser = "petshop_test"
            $script:DbPassword = "test_password"
            $script:RedisHost = "test-redis.pet-service.com"
            $script:RedisPort = 6379
            $script:RedisPassword = "test_redis_password"
            $script:LogLevel = "INFO"
        }
        'prod' {
            $script:ServerPort = 8080
            $script:DbHost = "prod-db.pet-service.com"
            $script:DbPort = 3306
            $script:DbName = "petshop_prod"
            $script:DbUser = "petshop_prod"
            $script:DbPassword = "prod_db_password"
            $script:RedisHost = "prod-redis.pet-service.com"
            $script:RedisPort = 6379
            $script:RedisPassword = "prod_redis_password"
            $script:LogLevel = "WARN"
        }
    }
    
    Write-Success "环境配置加载完成"
}

# 检查依赖
function Check-Dependencies {
    Write-Info "检查依赖..."
    
    $deps = @('java', 'mvn', 'node', 'npm')
    $missing = @()
    
    foreach ($dep in $deps) {
        if (-not (Get-Command $dep -ErrorAction SilentlyContinue)) {
            $missing += $dep
        }
    }
    
    if ($missing.Count -gt 0) {
        Write-Error "缺少依赖：$($missing -join ', ')"
        Write-Info "请安装缺少的依赖后重新运行"
        exit 1
    }
    
    Write-Success "依赖检查通过"
}

# 创建目录结构
function Create-Directories {
    Write-Info "创建目录结构..."
    
    $dirs = @(
        (Join-Path $AppDir "backend"),
        (Join-Path $AppDir "frontend"),
        (Join-Path $AppDir "logs"),
        (Join-Path $AppDir "backup"),
        (Join-Path $AppDir "config")
    )
    
    foreach ($dir in $dirs) {
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
    }
    
    Write-Success "目录创建完成"
}

# 备份当前版本
function Backup-Current {
    if ($SkipBackup) {
        Write-Warning "跳过备份"
        return
    }
    
    Write-Info "备份当前版本..."
    
    $backupName = "${AppName}-backup-${Timestamp}"
    $backupPath = Join-Path $BackupDir $backupName
    
    New-Item -ItemType Directory -Path $backupPath -Force | Out-Null
    
    # 备份后端
    $backendJar = Join-Path $AppDir "backend\${AppName}.jar"
    if (Test-Path $backendJar) {
        Copy-Item $backendJar $backupPath
    }
    
    # 备份前端
    $frontendDist = Join-Path $AppDir "frontend\dist"
    if (Test-Path $frontendDist) {
        Copy-Item $frontendDist $backupPath -Recurse
    }
    
    # 备份配置文件
    $configFile = Join-Path $AppDir "config\application.yml"
    if (Test-Path $configFile) {
        Copy-Item $configFile $backupPath
    }
    
    # 保留最近 10 个备份
    Get-ChildItem $BackupDir -Directory | 
        Sort-Object CreationTime -Descending | 
        Select-Object -Skip 10 | 
        Remove-Item -Recurse -Force
    
    Write-Success "备份完成：$backupName"
}

# 构建后端
function Build-Backend {
    Write-Info "构建后端应用..."
    
    $backendDir = Join-Path $CurrentDir "src"
    Push-Location $backendDir
    
    try {
        # 清理
        Write-Info "清理旧构建..."
        mvn clean
        
        # 编译
        Write-Info "编译代码..."
        mvn compile
        
        # 测试
        if (-not $SkipTests -and $Env -ne 'dev') {
            Write-Info "执行单元测试..."
            mvn test
        } else {
            Write-Warning "跳过测试"
        }
        
        # 打包
        Write-Info "打包应用..."
        if ($SkipTests) {
            mvn package -DskipTests
        } else {
            mvn package
        }
        
        # 复制 JAR 文件
        $targetDir = Join-Path $AppDir "backend"
        $jarFiles = Get-ChildItem "target\*.jar" -Exclude "*-sources.jar", "*-javadoc.jar"
        if ($jarFiles) {
            Copy-Item $jarFiles[0].FullName (Join-Path $targetDir "${AppName}.jar") -Force
        }
        
        Write-Success "后端构建完成"
    }
    finally {
        Pop-Location
    }
}

# 构建前端
function Build-Frontend {
    Write-Info "构建前端应用..."
    
    $frontendDir = Join-Path $CurrentDir "petshop-vue"
    Push-Location $frontendDir
    
    try {
        # 设置环境变量
        switch ($Env) {
            'prod' {
                $env:VITE_USE_MOCK = 'false'
                $env:VITE_API_BASE_URL = 'https://api.pet-service.com'
                $env:VITE_APP_TITLE = '宠物服务平台'
            }
            'test' {
                $env:VITE_USE_MOCK = 'false'
                $env:VITE_API_BASE_URL = 'http://test-api.pet-service.com'
                $env:VITE_APP_TITLE = '宠物服务平台（测试）'
            }
            default {
                $env:VITE_USE_MOCK = 'true'
                $env:VITE_API_BASE_URL = 'http://localhost:8080'
                $env:VITE_APP_TITLE = '宠物服务平台（开发）'
            }
        }
        
        # 安装依赖
        Write-Info "安装依赖..."
        npm ci
        
        # 类型检查
        Write-Info "类型检查..."
        npm run type-check
        
        # 代码检查
        Write-Info "代码检查..."
        npm run lint
        
        # 构建
        Write-Info "执行构建..."
        npm run build
        
        # 复制构建产物
        $targetDir = Join-Path $AppDir "frontend"
        if (Test-Path "dist") {
            if (Test-Path (Join-Path $targetDir "dist")) {
                Remove-Item (Join-Path $targetDir "dist") -Recurse -Force
            }
            Copy-Item "dist" $targetDir -Recurse
        }
        
        Write-Success "前端构建完成"
    }
    finally {
        Pop-Location
    }
}

# 生成配置文件
function Generate-Config {
    Write-Info "生成配置文件..."
    
    $configPath = Join-Path $AppDir "config\application.yml"
    
    $config = @"
server:
  port: ${script:ServerPort}

spring:
  datasource:
    url: jdbc:mysql://${script:DbHost}:${script:DbPort}/${script:DbName}?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: ${script:DbUser}
    password: ${script:DbPassword}
    driver-class-name: com.mysql.cj.jdbc.Driver
  
  redis:
    host: ${script:RedisHost}
    port: ${script:RedisPort}
    password: ${script:RedisPassword}
    database: 0
    timeout: 5000ms

logging:
  level:
    root: ${script:LogLevel}
    com.petshop: ${script:LogLevel}
"@
    
    Set-Content -Path $configPath -Value $config -Encoding UTF8
    
    Write-Success "配置文件生成完成"
}

# 停止服务
function Stop-Service {
    Write-Info "停止服务..."
    
    $process = Get-Process | Where-Object { 
        $_.ProcessName -eq 'java' -and $_.CommandLine -like "*${AppName}.jar*" 
    }
    
    if ($process) {
        Write-Info "等待服务停止..."
        Stop-Process -Id $process.Id -Force
        Start-Sleep -Seconds 5
        Write-Success "服务已停止"
    } else {
        Write-Warning "服务未运行"
    }
}

# 启动服务
function Start-Service {
    Write-Info "启动服务..."
    
    $backendDir = Join-Path $AppDir "backend"
    $jarPath = Join-Path $backendDir "${AppName}.jar"
    $logPath = Join-Path $LogDir "backend.log"
    
    # 设置 JVM 参数
    $javaOpts = "-Xms512m -Xmx2g -XX:+UseG1GC -XX:MaxGCPauseMillis=200"
    $javaOpts += " -Dspring.profiles.active=${Env}"
    $javaOpts += " -Dspring.config.location=${configPath}"
    $javaOpts += " -Dlogging.file.path=${LogDir}"
    
    # 启动后端
    $processInfo = New-Object System.Diagnostics.ProcessStartInfo
    $processInfo.FileName = "java"
    $processInfo.Arguments = "$javaOpts -jar `"$jarPath`""
    $processInfo.WorkingDirectory = $backendDir
    $processInfo.UseShellExecute = $false
    $processInfo.CreateNoWindow = $true
    $processInfo.RedirectStandardOutput = $true
    $processInfo.RedirectStandardError = $true
    
    $process = New-Object System.Diagnostics.Process
    $process.StartInfo = $processInfo
    $process.Start() | Out-Null
    
    Write-Info "等待服务启动..."
    Start-Sleep -Seconds 10
    
    # 检查服务是否启动成功
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:${script:ServerPort}/api/health" -TimeoutSec 5 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Success "服务启动成功"
        } else {
            throw "服务返回状态码：$($response.StatusCode)"
        }
    }
    catch {
        Write-Error "服务启动失败，请查看日志：$logPath"
        exit 1
    }
}

# 健康检查
function Invoke-HealthCheck {
    Write-Info "执行健康检查..."
    
    $maxRetries = 10
    $retryCount = 0
    
    while ($retryCount -lt $maxRetries) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:${script:ServerPort}/api/health" -TimeoutSec 5 -UseBasicParsing
            if ($response.StatusCode -eq 200) {
                Write-Success "健康检查通过"
                return $true
            }
        }
        catch {
            $retryCount++
            Write-Warning "健康检查失败，第${retryCount}次重试..."
            Start-Sleep -Seconds 5
        }
    }
    
    Write-Error "健康检查失败，已重试${maxRetries}次"
    return $false
}

# 执行数据库迁移
function Invoke-Migration {
    Write-Info "执行数据库迁移..."
    
    $migrationScript = Join-Path $CurrentDir "migrations\migrate.ps1"
    if (Test-Path $migrationScript) {
        & $migrationScript -Env $Env
        Write-Success "数据库迁移完成"
    } else {
        Write-Warning "数据库迁移脚本不存在，跳过"
    }
}

# 灰度发布
function Invoke-GrayRelease {
    Write-Info "执行灰度发布，当前比例：${GrayScale}%"
    
    # 这里可以集成负载均衡器的 API 来调整流量比例
    # 示例：更新 Nginx 配置或调用云服务商的 API
    
    switch ($GrayScale) {
        10 { Write-Info "灰度 10% 流量" }
        30 { Write-Info "灰度 30% 流量" }
        50 { Write-Info "灰度 50% 流量" }
        100 { Write-Info "全量发布" }
        default { Write-Info "灰度 ${GrayScale}% 流量" }
    }
    
    # 等待观察
    if ($GrayScale -lt 100) {
        Write-Info "观察 30 分钟..."
        Start-Sleep -Seconds 1800  # 30 分钟，实际使用时应该手动确认
    }
}

# 清理旧版本
function Cleanup-OldVersions {
    Write-Info "清理旧版本..."
    
    $backendDir = Join-Path $AppDir "backend"
    
    # 保留最近 5 个版本的 JAR 文件
    Get-ChildItem $backendDir -Filter "*.jar" | 
        Sort-Object LastWriteTime -Descending | 
        Select-Object -Skip 5 | 
        Remove-Item -Force
    
    Write-Success "清理完成"
}

# 主函数
function Main {
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Info "宠物服务平台部署脚本"
    Write-Info "环境：${Env}"
    Write-Info "版本：${Version}"
    Write-Info "灰度比例：${GrayScale}%"
    Write-Host "==========================================" -ForegroundColor Cyan
    
    try {
        # 1. 加载配置
        Load-EnvConfig
        
        # 2. 检查依赖
        Check-Dependencies
        
        # 3. 创建目录
        Create-Directories
        
        # 4. 备份当前版本
        if ($Env -ne 'dev' -and -not $SkipBackup) {
            Backup-Current
        }
        
        # 5. 停止服务
        if ($Env -ne 'dev') {
            Stop-Service
        }
        
        # 6. 构建应用
        Build-Backend
        Build-Frontend
        
        # 7. 生成配置
        Generate-Config
        
        # 8. 执行数据库迁移
        if ($Env -ne 'dev') {
            Invoke-Migration
        }
        
        # 9. 灰度发布
        if ($Env -eq 'prod') {
            Invoke-GrayRelease
        }
        
        # 10. 启动服务
        Start-Service
        
        # 11. 健康检查
        if (-not (Invoke-HealthCheck)) {
            throw "健康检查失败"
        }
        
        # 12. 清理旧版本
        if ($Env -ne 'dev') {
            Cleanup-OldVersions
        }
        
        Write-Host "==========================================" -ForegroundColor Cyan
        Write-Success "部署完成！"
        Write-Info "服务地址：http://localhost:${script:ServerPort}"
        Write-Info "日志目录：${LogDir}"
        Write-Host "==========================================" -ForegroundColor Cyan
    }
    catch {
        Write-Error "部署失败：$_"
        Write-Error $_.ScriptStackTrace
        exit 1
    }
}

# 执行主函数
Main
