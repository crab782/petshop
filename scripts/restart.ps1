# 宠物服务平台 - 生产环境重启脚本
# PowerShell 7 脚本

param(
    [string]$Environment = "prod",
    [string]$Profile = "prod",
    [int]$Port = 8080,
    [int]$ManagementPort = 8081,
    [int]$StopTimeout = 30,
    [switch]$Force,
    [string]$JavaOpts = ""
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "宠物服务平台 - 生产环境重启脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ProjectRoot = $PSScriptRoot | Split-Path -Parent
Set-Location $ProjectRoot

Write-Host "项目根目录: $ProjectRoot" -ForegroundColor Yellow
Write-Host ""

Write-Host "步骤 1: 停止应用" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Gray

$StopScript = Join-Path $PSScriptRoot "stop.ps1"
if (Test-Path $StopScript) {
    $StopParams = @{
        Timeout = $StopTimeout
    }
    if ($Force) {
        $StopParams.Force = $true
    }
    
    & $StopScript @StopParams
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "警告: 停止脚本返回非零退出码: $LASTEXITCODE" -ForegroundColor Yellow
    }
} else {
    Write-Host "警告: 未找到停止脚本: $StopScript" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "等待 5 秒..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "步骤 2: 启动应用" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Gray

$StartScript = Join-Path $PSScriptRoot "start.ps1"
if (Test-Path $StartScript) {
    $StartParams = @{
        Environment = $Environment
        Profile = $Profile
        Port = $Port
        ManagementPort = $ManagementPort
    }
    if ($JavaOpts) {
        $StartParams.JavaOpts = $JavaOpts
    }
    
    & $StartScript @StartParams
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "应用重启成功！" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        exit 0
    } else {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Red
        Write-Host "应用重启失败！" -ForegroundColor Red
        Write-Host "========================================" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "错误: 未找到启动脚本: $StartScript" -ForegroundColor Red
    exit 1
}
