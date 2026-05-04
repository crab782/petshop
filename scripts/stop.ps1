# 宠物服务平台 - 生产环境停止脚本
# PowerShell 7 脚本

param(
    [int]$Timeout = 30,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "宠物服务平台 - 生产环境停止脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ProjectRoot = $PSScriptRoot | Split-Path -Parent
Set-Location $ProjectRoot

Write-Host "项目根目录: $ProjectRoot" -ForegroundColor Yellow

$PidFile = "logs\petshop.pid"

if (-not (Test-Path $PidFile)) {
    Write-Host "警告: PID 文件不存在: $PidFile" -ForegroundColor Yellow
    
    $JavaProcesses = Get-Process -Name "java" -ErrorAction SilentlyContinue | Where-Object {
        $_.MainWindowTitle -eq "" -and $_.Path -like "*petshop*"
    }
    
    if ($JavaProcesses) {
        Write-Host "找到 Java 进程:" -ForegroundColor Yellow
        $JavaProcesses | Format-Table -Property Id, ProcessName, StartTime, CPU -AutoSize
        
        if ($Force -or $PSCmdlet.ShouldContinue("是否停止这些进程？", "确认停止")) {
            foreach ($Proc in $JavaProcesses) {
                Write-Host "停止进程: $($Proc.Id)" -ForegroundColor Yellow
                Stop-Process -Id $Proc.Id -Force:$Force
            }
            Write-Host "进程已停止" -ForegroundColor Green
        }
    } else {
        Write-Host "未找到运行中的应用进程" -ForegroundColor Yellow
    }
    exit 0
}

$ProcessId = Get-Content $PidFile -ErrorAction SilentlyContinue

if (-not $ProcessId) {
    Write-Host "错误: 无法读取 PID 文件" -ForegroundColor Red
    exit 1
}

Write-Host "读取到进程 ID: $ProcessId" -ForegroundColor Yellow

$Process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue

if (-not $Process) {
    Write-Host "警告: 进程 $ProcessId 不存在，可能已经停止" -ForegroundColor Yellow
    Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
    Write-Host "已删除 PID 文件" -ForegroundColor Green
    exit 0
}

Write-Host "找到进程: $($Process.ProcessName) (PID: $($Process.Id))" -ForegroundColor Green
Write-Host "启动时间: $($Process.StartTime)" -ForegroundColor White
Write-Host "CPU 时间: $($Process.CPU) 秒" -ForegroundColor White
Write-Host ""

if ($Force) {
    Write-Host "强制停止进程..." -ForegroundColor Yellow
    Stop-Process -Id $ProcessId -Force
    Start-Sleep -Seconds 2
    
    $Process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue
    if (-not $Process) {
        Write-Host "进程已强制停止" -ForegroundColor Green
        Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
        exit 0
    } else {
        Write-Host "错误: 无法停止进程 $ProcessId" -ForegroundColor Red
        exit 1
    }
}

Write-Host "发送停止信号..." -ForegroundColor Yellow
Stop-Process -Id $ProcessId

Write-Host "等待进程停止（超时: ${Timeout}秒）..." -ForegroundColor Yellow

$WaitedSeconds = 0
while ($WaitedSeconds -lt $Timeout) {
    Start-Sleep -Seconds 1
    $WaitedSeconds++
    
    $Process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue
    
    if (-not $Process) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "应用已成功停止" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
        Write-Host "已删除 PID 文件" -ForegroundColor Green
        exit 0
    }
    
    Write-Host "." -NoNewline -ForegroundColor Gray
}

Write-Host ""
Write-Host "警告: 进程未在 ${Timeout} 秒内停止" -ForegroundColor Yellow

if ($PSCmdlet.ShouldContinue("是否强制停止进程？", "确认强制停止")) {
    Write-Host "强制停止进程..." -ForegroundColor Yellow
    Stop-Process -Id $ProcessId -Force
    Start-Sleep -Seconds 2
    
    $Process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue
    if (-not $Process) {
        Write-Host "进程已强制停止" -ForegroundColor Green
        Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
        exit 0
    } else {
        Write-Host "错误: 无法停止进程 $ProcessId" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "取消强制停止，进程仍在运行" -ForegroundColor Yellow
    exit 1
}
