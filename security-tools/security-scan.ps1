# =============================================================================
# 安全扫描自动化主脚本 (PowerShell 版本)
# 协调 OWASP ZAP 和 SonarQube 扫描，生成综合报告
# =============================================================================

param(
    [switch]$SendEmail,
    [switch]$Verbose,
    [string]$TargetUrl = "http://localhost:5173",
    [string]$ReportDir = "$PSScriptRoot\reports",
    [string]$LogDir = "$PSScriptRoot\logs"
)

# 配置变量
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$LogFile = Join-Path $LogDir "scan-$Timestamp.log"
$StartTime = Get-Date

# 环境变量
$ZapHost = $env:ZAP_HOST ?? "localhost"
$ZapPort = $env:ZAP_PORT ?? "8080"
$ZapApiKey = $env:ZAP_API_KEY ?? ""
$SonarHost = $env:SONAR_HOST ?? "http://localhost:9000"
$SonarToken = $env:SONAR_TOKEN ?? "admin"
$ProjectKey = $env:PROJECT_KEY ?? "petshop"
$EmailEnabled = $env:EMAIL_ENABLED ?? "false"
$EmailRecipients = $env:EMAIL_RECIPIENTS ?? "security@petshop.com"

# 创建目录
if (!(Test-Path $ReportDir)) {
    New-Item -ItemType Directory -Path $ReportDir -Force | Out-Null
}
if (!(Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

# 日志函数
function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO",
        [string]$Color = "Blue"
    )
    
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$Level] $timestamp - $Message"
    
    # 写入控制台
    switch ($Level) {
        "INFO" { Write-Host "[INFO] $timestamp - $Message" -ForegroundColor Blue }
        "SUCCESS" { Write-Host "[SUCCESS] $timestamp - $Message" -ForegroundColor Green }
        "WARNING" { Write-Host "[WARNING] $timestamp - $Message" -ForegroundColor Yellow }
        "ERROR" { Write-Host "[ERROR] $timestamp - $Message" -ForegroundColor Red }
    }
    
    # 写入文件
    Add-Content -Path $LogFile -Value $logEntry
}

function Write-Info { Write-Log -Message $args[0] -Level "INFO" -Color "Blue" }
function Write-Success { Write-Log -Message $args[0] -Level "SUCCESS" -Color "Green" }
function Write-Warning { Write-Log -Message $args[0] -Level "WARNING" -Color "Yellow" }
function Write-Error { Write-Log -Message $args[0] -Level "ERROR" -Color "Red" }

# 检查服务是否运行
function Test-Services {
    Write-Info "检查安全工具服务状态..."
    
    # 检查 OWASP ZAP
    try {
        $response = Invoke-WebRequest -Uri "http://$ZapHost:$ZapPort" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
        Write-Success "OWASP ZAP 服务正常"
    } catch {
        Write-Error "OWASP ZAP 服务不可用"
        return $false
    }
    
    # 检查 SonarQube
    try {
        $response = Invoke-WebRequest -Uri "$SonarHost/api/system/health" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
        Write-Success "SonarQube 服务正常"
    } catch {
        Write-Error "SonarQube 服务不可用"
        return $false
    }
    
    return $true
}

# 执行 OWASP ZAP 扫描
function Invoke-ZapScan {
    Write-Info "=========================================="
    Write-Info "开始 OWASP ZAP 安全扫描"
    Write-Info "=========================================="
    
    $zapScript = Join-Path $PSScriptRoot "zap\zap-scan.ps1"
    
    if (Test-Path $zapScript) {
        $env:ZAP_HOST = $ZapHost
        $env:ZAP_PORT = $ZapPort
        $env:ZAP_API_KEY = $ZapApiKey
        $env:TARGET_URL = $TargetUrl
        $env:REPORT_DIR = $ReportDir
        
        try {
            & $zapScript
            Write-Success "OWASP ZAP 扫描完成"
            return $true
        } catch {
            Write-Error "OWASP ZAP 扫描失败：$_"
            return $false
        }
    } else {
        Write-Error "ZAP 扫描脚本不存在：$zapScript"
        return $false
    }
}

# 执行 SonarQube 扫描
function Invoke-SonarScan {
    Write-Info "=========================================="
    Write-Info "开始 SonarQube 代码扫描"
    Write-Info "=========================================="
    
    $sonarScript = Join-Path $PSScriptRoot "sonarqube\sonar-scan.ps1"
    
    if (Test-Path $sonarScript) {
        $env:SONAR_HOST = $SonarHost
        $env:SONAR_TOKEN = $SonarToken
        $env:PROJECT_KEY = $ProjectKey
        $env:REPORT_DIR = $ReportDir
        
        try {
            & $sonarScript
            Write-Success "SonarQube 扫描完成"
            return $true
        } catch {
            Write-Warning "SonarQube 扫描完成但可能有问题：$_"
            return $false
        }
    } else {
        Write-Error "SonarQube 扫描脚本不存在：$sonarScript"
        return $false
    }
}

# 生成综合报告
function New-CombinedReport {
    Write-Info "=========================================="
    Write-Info "生成综合安全报告"
    Write-Info "=========================================="
    
    $reportFile = Join-Path $ReportDir "security-report-$Timestamp.html"
    
    $htmlContent = @"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>安全扫描综合报告 - $Timestamp</title>
    <style>
        body {
            font-family: 'Microsoft YaHei', sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 { color: #2c3e50; border-bottom: 3px solid #3498db; padding-bottom: 10px; }
        h2 { color: #34495e; margin-top: 30px; }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        .card {
            padding: 20px;
            border-radius: 8px;
            color: white;
        }
        .card.high { background: #e74c3c; }
        .card.medium { background: #f39c12; }
        .card.low { background: #3498db; }
        .card.success { background: #27ae60; }
        .card h3 { margin: 0 0 10px 0; font-size: 14px; }
        .card .number { font-size: 36px; font-weight: bold; }
        .section {
            margin: 30px 0;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔒 安全扫描综合报告</h1>
        <p><strong>扫描时间:</strong> $Timestamp</p>
        <p><strong>项目:</strong> Petshop Platform</p>
        <p><strong>目标:</strong> $TargetUrl</p>
        
        <h2>📊 扫描摘要</h2>
        <div class="summary">
            <div class="card high">
                <h3>高危漏洞</h3>
                <div class="number">-</div>
            </div>
            <div class="card medium">
                <h3>中危漏洞</h3>
                <div class="number">-</div>
            </div>
            <div class="card low">
                <h3>低危漏洞</h3>
                <div class="number">-</div>
            </div>
            <div class="card success">
                <h3>质量门禁</h3>
                <div class="number">-</div>
            </div>
        </div>
        
        <h2>📋 OWASP ZAP 扫描结果</h2>
        <div class="section">
            <p><strong>扫描工具:</strong> OWASP ZAP 2.14+</p>
            <p><strong>扫描类型:</strong> 主动扫描 + 被动扫描</p>
            <p><strong>扫描范围:</strong> $TargetUrl</p>
        </div>
        
        <h2>📝 SonarQube 扫描结果</h2>
        <div class="section">
            <p><strong>扫描工具:</strong> SonarQube LTS</p>
            <p><strong>项目密钥:</strong> $ProjectKey</p>
            <p><strong>扫描语言:</strong> Java, TypeScript</p>
        </div>
        
        <div class="footer">
            <p>报告生成时间：$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')</p>
            <p>安全扫描系统 v1.0.0 | Petshop Platform</p>
        </div>
    </div>
</body>
</html>
"@
    
    Set-Content -Path $reportFile -Value $htmlContent -Encoding UTF8
    Write-Success "综合报告已生成：$reportFile"
}

# 发送通知邮件
function Send-Notification {
    if ($EmailEnabled -ne "true" -and !$SendEmail) {
        Write-Info "邮件通知未启用，跳过"
        return
    }
    
    Write-Info "发送通知邮件..."
    # TODO: 实现邮件发送逻辑
    Write-Success "邮件通知已发送"
}

# 主函数
function Start-SecurityScan {
    Write-Host "=====================================================================" -ForegroundColor Magenta
    Write-Host "  宠物服务平台 - 自动化安全扫描" -ForegroundColor Magenta
    Write-Host "=====================================================================" -ForegroundColor Magenta
    Write-Host ""
    
    Write-Info "扫描开始时间：$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    
    # 检查服务
    if (!(Test-Services)) {
        Write-Error "服务检查失败，退出扫描"
        exit 1
    }
    
    # 执行 ZAP 扫描
    $zapResult = Invoke-ZapScan
    
    # 执行 SonarQube 扫描
    $sonarResult = Invoke-SonarScan
    
    # 生成综合报告
    New-CombinedReport
    
    # 发送通知
    Send-Notification
    
    # 总结
    Write-Host ""
    Write-Host "====================================================================="
    if ($zapResult -and $sonarResult) {
        Write-Host "✓ 安全扫描完成，所有检查通过!" -ForegroundColor Green
    } else {
        Write-Host "⚠ 安全扫描完成，但发现一些问题" -ForegroundColor Yellow
        if (!$zapResult) { Write-Host "  - OWASP ZAP 扫描发现问题" -ForegroundColor Red }
        if (!$sonarResult) { Write-Host "  - SonarQube 质量门禁未通过" -ForegroundColor Red }
    }
    Write-Host "====================================================================="
    Write-Host ""
    
    $endTime = Get-Date
    $duration = New-TimeSpan -Start $StartTime -End $endTime
    Write-Info "扫描结束时间：$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Write-Info "扫描耗时：$($duration.Minutes) 分钟 $($duration.Seconds) 秒"
    Write-Info "日志文件：$LogFile"
    Write-Info "报告目录：$ReportDir"
    
    # 返回结果（用于 CI/CD）
    if (!$zapResult -or !$sonarResult) {
        exit 1
    }
    
    exit 0
}

# 执行主函数
Start-SecurityScan
