# =============================================================================
# Windows 任务计划程序配置脚本
# 配置每周自动安全扫描的定时任务
# =============================================================================

param(
    [switch]$Remove,
    [switch]$ShowOnly
)

# 配置变量
$TaskName = "Petshop Security Scan"
$TaskPath = "\Petshop\Security Scan"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ScanScript = Join-Path $ScriptDir "security-scan.ps1"
$LogDir = Join-Path $ScriptDir "logs"
$TriggerTime = "2:00 AM"
$TriggerDays = "Monday"

# 颜色函数
function Write-Info { Write-Host "[INFO] $args" -ForegroundColor Blue }
function Write-Success { Write-Host "[SUCCESS] $args" -ForegroundColor Green }
function Write-Warning { Write-Host "[WARNING] $args" -ForegroundColor Yellow }
function Write-Error { Write-Host "[ERROR] $args" -ForegroundColor Red }

# 检查 PowerShell 执行策略
Check-ExecutionPolicy {
    Write-Info "检查 PowerShell 执行策略..."
    
    $executionPolicy = Get-ExecutionPolicy -Scope CurrentUser
    
    if ($executionPolicy -eq "Restricted") {
        Write-Warning "PowerShell 执行策略为 Restricted，需要更改..."
        
        $change = Read-Host "是否更改执行策略为 RemoteSigned? (y/n)"
        if ($change -eq "y") {
            Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
            Write-Success "执行策略已更改为 RemoteSigned"
        } else {
            Write-Error "执行策略未更改，脚本可能无法运行"
        }
    } else {
        Write-Success "执行策略配置正确：$executionPolicy"
    }
}

# 创建日志目录
New-LogDirectory {
    Write-Info "创建日志目录..."
    
    if (!(Test-Path $LogDir)) {
        New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
        Write-Success "日志目录已创建：$LogDir"
    } else {
        Write-Success "日志目录已存在"
    }
}

# 检查任务是否已存在
Test-TaskExists {
    Write-Info "检查任务计划是否已存在..."
    
    $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    
    if ($task) {
        Write-Warning "任务计划已存在：$TaskName"
        return $true
    } else {
        Write-Info "任务计划不存在"
        return $false
    }
}

# 创建任务计划
New-ScheduledTaskConfig {
    Write-Info "创建任务计划配置..."
    
    # 创建触发器（每周一凌晨 2 点）
    $trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek $TriggerDays -At $TriggerTime
    
    # 创建操作（执行 PowerShell 脚本）
    $action = New-ScheduledTaskAction -Execute "PowerShell.exe" `
        -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$ScanScript`"" `
        -WorkingDirectory $ScriptDir
    
    # 创建设置
    $settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -StartWhenAvailable `
        -RunOnlyIfNetworkAvailable `
        -WakeToRun `
        -ExecutionTimeLimit (New-TimeSpan -Hours 4) `
        -RestartCount 3 `
        -RestartInterval (New-TimeSpan -Minutes 5)
    
    # 创建主体（使用当前用户）
    $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME `
        -LogonType S4U `
        -RunLevel Highest
    
    # 注册任务
    Register-ScheduledTask `
        -TaskName $TaskName `
        -TaskPath $TaskPath `
        -Trigger $trigger `
        -Action $action `
        -Settings $settings `
        -Principal $principal `
        -Description "每周自动执行 OWASP ZAP 和 SonarQube 安全扫描" `
        -Force
    
    Write-Success "任务计划已创建：$TaskName"
}

# 删除任务计划
Remove-ScheduledTaskConfig {
    Write-Info "删除任务计划..."
    
    if (Test-TaskExists) {
        Unregister-ScheduledTask -TaskName $TaskName -TaskPath $TaskPath -Confirm:$false
        Write-Success "任务计划已删除"
    } else {
        Write-Warning "任务计划不存在"
    }
}

# 显示任务计划信息
Show-ScheduledTaskInfo {
    Write-Info "任务计划配置信息:"
    Write-Host ""
    Write-Host "任务名称：$TaskName" -ForegroundColor Cyan
    Write-Host "任务路径：$TaskPath" -ForegroundColor Cyan
    Write-Host "触发时间：$TriggerTime" -ForegroundColor Cyan
    Write-Host "触发日期：$TriggerDays" -ForegroundColor Cyan
    Write-Host "脚本路径：$ScanScript" -ForegroundColor Cyan
    Write-Host "日志目录：$LogDir" -ForegroundColor Cyan
    Write-Host ""
    
    if (Test-TaskExists) {
        $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
        Write-Host "任务状态：$($task.State)" -ForegroundColor Cyan
        Write-Host "上次运行时间：$($task.LastRunTime)" -ForegroundColor Cyan
        Write-Host "下次运行时间：$($task.NextRunTime)" -ForegroundColor Cyan
        Write-Host ""
    }
}

# 测试任务
Test-ScheduledTask {
    Write-Info "测试任务计划..."
    
    $test = Read-Host "是否立即执行一次扫描测试？(y/n)"
    if ($test -eq "y") {
        Write-Info "执行测试扫描..."
        & $ScanScript
        Write-Success "测试扫描完成"
    }
}

# 显示使用说明
Show-Usage {
    Write-Host ""
    Write-Host "=====================================================================" -ForegroundColor Green
    Write-Host "  任务计划配置完成!" -ForegroundColor Green
    Write-Host "=====================================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "已配置的任务:" -ForegroundColor Yellow
    Write-Host "  - 每周安全扫描：每周一凌晨 2:00 执行" -ForegroundColor White
    Write-Host ""
    Write-Host "管理命令:" -ForegroundColor Yellow
    Write-Host "  查看任务：Get-ScheduledTask -TaskName `"$TaskName`"" -ForegroundColor White
    Write-Host "  启动任务：Start-ScheduledTask -TaskName `"$TaskName`"" -ForegroundColor White
    Write-Host "  停止任务：Stop-ScheduledTask -TaskName `"$TaskName`"" -ForegroundColor White
    Write-Host "  删除任务：Unregister-ScheduledTask -TaskName `"$TaskName`" -Force" -ForegroundColor White
    Write-Host ""
    Write-Host "查看任务历史:" -ForegroundColor Yellow
    Write-Host "  Get-ScheduledTaskInfo -TaskName `"$TaskName`" | Select-Object -ExpandProperty LastTaskResult" -ForegroundColor White
    Write-Host ""
    Write-Host "查看扫描日志:" -ForegroundColor Yellow
    Write-Host "  Get-Content $LogDir\security-scan.log -Tail 50" -ForegroundColor White
    Write-Host ""
    Write-Host "手动执行扫描:" -ForegroundColor Yellow
    Write-Host "  & $ScanScript" -ForegroundColor White
    Write-Host ""
    Write-Host "=====================================================================" -ForegroundColor Green
    Write-Host ""
}

# 主函数
Start-Configuration {
    Write-Host "=====================================================================" -ForegroundColor Magenta
    Write-Host "  宠物服务平台 - Windows 任务计划程序配置" -ForegroundColor Magenta
    Write-Host "=====================================================================" -ForegroundColor Magenta
    Write-Host ""
    
    if ($Remove) {
        # 删除模式
        Remove-ScheduledTaskConfig
    } elseif ($ShowOnly) {
        # 仅显示
        Show-ScheduledTaskInfo
    } else {
        # 配置模式
        Check-ExecutionPolicy
        New-LogDirectory
        
        if (!(Test-TaskExists)) {
            New-ScheduledTaskConfig
        } else {
            Write-Warning "任务已存在，跳过创建"
        }
        
        Show-ScheduledTaskInfo
        # Test-ScheduledTask  # 可选
        Show-Usage
    }
}

# 执行主函数
Start-Configuration
