# 宠物服务平台 - 生产环境启动脚本
# PowerShell 7 脚本

param(
    [string]$Environment = "prod",
    [string]$Profile = "prod",
    [int]$Port = 8080,
    [int]$ManagementPort = 8081,
    [string]$JavaOpts = "",
    [string]$LogFile = "logs\startup.log"
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "宠物服务平台 - 生产环境启动脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ProjectRoot = $PSScriptRoot | Split-Path -Parent
Set-Location $ProjectRoot

Write-Host "项目根目录: $ProjectRoot" -ForegroundColor Yellow

$JarFile = Get-ChildItem -Path "target" -Filter "*.jar" -File | Where-Object { $_.Name -notlike "*-sources.jar" } | Select-Object -First 1

if (-not $JarFile) {
    Write-Host "错误: 未找到 JAR 文件，请先执行构建" -ForegroundColor Red
    Write-Host "请运行: .\mvnw clean package -DskipTests" -ForegroundColor Yellow
    exit 1
}

Write-Host "找到 JAR 文件: $($JarFile.FullName)" -ForegroundColor Green

if (-not (Test-Path "logs")) {
    New-Item -ItemType Directory -Path "logs" -Force | Out-Null
    Write-Host "创建日志目录: logs" -ForegroundColor Green
}

$Env:SPRING_PROFILES_ACTIVE = $Profile
$Env:SERVER_PORT = $Port
$Env:MANAGEMENT_PORT = $ManagementPort
$Env:JAVA_OPTS = $JavaOpts

$DefaultJavaOpts = @(
    "-Xms2g",
    "-Xmx4g",
    "-XX:+UseG1GC",
    "-XX:MaxGCPauseMillis=200",
    "-XX:+HeapDumpOnOutOfMemoryError",
    "-XX:HeapDumpPath=logs\heapdump.hprof",
    "-Djava.security.egd=file:/dev/./urandom",
    "-Dspring.profiles.active=$Profile",
    "-Dserver.port=$Port",
    "-Dmanagement.server.port=$ManagementPort",
    "-Dfile.encoding=UTF-8",
    "-Duser.timezone=Asia/Shanghai",
    "-XX:+PrintGCDetails",
    "-XX:+PrintGCDateStamps",
    "-Xloggc:logs\gc.log",
    "-XX:+UseGCLogFileRotation",
    "-XX:NumberOfGCLogFiles=10",
    "-XX:GCLogFileSize=10M"
)

$AllJavaOpts = $DefaultJavaOpts -join " "
if ($JavaOpts) {
    $AllJavaOpts += " $JavaOpts"
}

Write-Host ""
Write-Host "启动参数:" -ForegroundColor Yellow
Write-Host "  环境: $Environment" -ForegroundColor White
Write-Host "  Profile: $Profile" -ForegroundColor White
Write-Host "  应用端口: $Port" -ForegroundColor White
Write-Host "  管理端口: $ManagementPort" -ForegroundColor White
Write-Host "  JVM 参数: $AllJavaOpts" -ForegroundColor White
Write-Host ""

Write-Host "正在启动应用..." -ForegroundColor Yellow

$Process = Start-Process -FilePath "java" `
    -ArgumentList @($AllJavaOpts.Split(" ") + @("-jar", $JarFile.FullName)) `
    -RedirectStandardOutput $LogFile `
    -RedirectStandardError "logs\error.log" `
    -PassThru `
    -NoNewWindow

$ProcessId = $Process.Id
Write-Host "应用进程 ID: $ProcessId" -ForegroundColor Green

$PidFile = "logs\petshop.pid"
$ProcessId | Out-File -FilePath $PidFile -Encoding UTF8
Write-Host "PID 文件已创建: $PidFile" -ForegroundColor Green

Write-Host ""
Write-Host "等待应用启动..." -ForegroundColor Yellow

$MaxWaitSeconds = 120
$WaitedSeconds = 0
$HealthCheckUrl = "http://localhost:$ManagementPort/actuator/health"

while ($WaitedSeconds -lt $MaxWaitSeconds) {
    Start-Sleep -Seconds 2
    $WaitedSeconds += 2
    
    try {
        $Response = Invoke-WebRequest -Uri $HealthCheckUrl -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($Response.StatusCode -eq 200) {
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host "应用启动成功！" -ForegroundColor Green
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "访问地址:" -ForegroundColor Cyan
            Write-Host "  应用: http://localhost:$Port" -ForegroundColor White
            Write-Host "  健康检查: $HealthCheckUrl" -ForegroundColor White
            Write-Host "  Prometheus: http://localhost:$ManagementPort/actuator/prometheus" -ForegroundColor White
            Write-Host "  Swagger UI: http://localhost:$Port/swagger-ui.html" -ForegroundColor White
            Write-Host ""
            Write-Host "日志文件:" -ForegroundColor Cyan
            Write-Host "  启动日志: $LogFile" -ForegroundColor White
            Write-Host "  GC 日志: logs\gc.log" -ForegroundColor White
            Write-Host "  错误日志: logs\error.log" -ForegroundColor White
            Write-Host ""
            exit 0
        }
    } catch {
        # 继续等待
    }
    
    Write-Host "." -NoNewline -ForegroundColor Gray
}

Write-Host ""
Write-Host "警告: 应用启动超时（${MaxWaitSeconds}秒）" -ForegroundColor Yellow
Write-Host "请检查日志文件: $LogFile" -ForegroundColor Yellow
Write-Host "进程仍在运行，PID: $ProcessId" -ForegroundColor Yellow
exit 1
