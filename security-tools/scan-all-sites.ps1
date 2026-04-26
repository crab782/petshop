# =============================================================================
# 一键扫描所有站点脚本 (PowerShell 版本)
# 使用 OWASP ZAP 扫描宠物服务平台的所有端点
# =============================================================================

$ErrorActionPreference = "Stop"

# 配置
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ReportDir = Join-Path $ScriptDir "reports"
$Date = Get-Date -Format "yyyyMMdd_HHmmss"
$ZapUrl = "http://localhost:8090"

# 目标站点
$Targets = @{
    "用户端" = "http://localhost:5173"
    "商家端" = "http://localhost:5173/merchant"
    "平台端" = "http://localhost:5173/admin"
    "后端 API" = "http://localhost:8080/v3/api-docs"
}

# 日志函数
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

# 创建报告目录
if (-not (Test-Path $ReportDir)) {
    New-Item -ItemType Directory -Path $ReportDir | Out-Null
}

# 检查 OWASP ZAP 是否运行
function Test-ZapRunning {
    Write-Info "检查 OWASP ZAP 服务..."
    
    try {
        $response = Invoke-WebRequest -Uri $ZapUrl -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Success "OWASP ZAP 服务正常"
            return $true
        }
    } catch {
        # Ignore errors
    }
    
    Write-Error-Custom "OWASP ZAP 未运行，请先启动服务"
    Write-Host "运行：docker compose -p petshop-security up -d"
    return $false
}

# 扫描单个站点
function Invoke-SiteScan {
    param(
        [string]$Name,
        [string]$Url
    )
    
    $ReportFile = "zap_$($Name.Replace(' ', '_'))_${Date}.html"
    $ReportPath = Join-Path $ReportDir $ReportFile
    
    Write-Info "开始扫描 $Name`: $Url"
    
    docker run -t --rm `
        -v "${ReportDir}:/zap/wrk/:rw" `
        owasp/zap2docker-stable zap-baseline.py `
        -t $Url `
        -r $ReportFile `
        -a
    
    Write-Success "$Name 扫描完成，报告：$ReportPath"
}

# 扫描 API
function Invoke-ApiScan {
    param(
        [string]$Name,
        [string]$Url
    )
    
    $ReportFile = "zap_api_${Date}.html"
    $ReportPath = Join-Path $ReportDir $ReportFile
    
    Write-Info "开始扫描 $Name`: $Url"
    
    docker run -t --rm `
        -v "${ReportDir}:/zap/wrk/:rw" `
        owasp/zap2docker-stable zap-api-scan.py `
        -t $Url `
        -f openapi `
        -r $ReportFile
    
    Write-Success "$Name 扫描完成，报告：$ReportPath"
}

# 生成汇总报告
function New-SummaryReport {
    $SummaryFile = Join-Path $ReportDir "summary_${Date}.md"
    
    Write-Info "生成汇总报告..."
    
    $content = @"
# OWASP ZAP 扫描汇总报告

**扫描时间**: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')

## 扫描目标

| 站点名称 | 目标 URL | 报告文件 |
|---------|---------|---------|
"@
    
    foreach ($target in $Targets.GetEnumerator()) {
        $name = $target.Key
        $url = $target.Value
        $reportName = "zap_$($name.Replace(' ', '_'))_${Date}.html"
        if ($name -eq "后端 API") {
            $reportName = "zap_api_${Date}.html"
        }
        $content += "| $name | $url | $reportName |`n"
    }
    
    $content += @"

## 扫描说明

- 使用 OWASP ZAP 基线扫描
- API 扫描使用 OpenAPI 规范
- 所有报告已保存到 \`reports/\` 目录

## 下一步

1. 查看各个站点的扫描报告
2. 修复发现的安全问题
3. 重新扫描验证修复效果

---
*报告由 deploy-security-tools.ps1 自动生成*
"@
    
    Set-Content -Path $SummaryFile -Value $content
    Write-Success "汇总报告已生成：$SummaryFile"
}

# 主函数
function Main {
    Write-Host "=====================================================================" 
    Write-Host "  宠物服务平台 - OWASP ZAP 安全扫描"
    Write-Host "====================================================================="
    Write-Host ""
    
    # 检查 ZAP
    if (-not (Test-ZapRunning)) {
        exit 1
    }
    
    # 扫描所有站点
    foreach ($target in $Targets.GetEnumerator()) {
        $name = $target.Key
        $url = $target.Value
        
        if ($name -eq "后端 API") {
            Invoke-ApiScan -Name $name -Url $url
        } else {
            Invoke-SiteScan -Name $name -Url $url
        }
        
        Write-Host ""
    }
    
    # 生成汇总报告
    New-SummaryReport
    
    Write-Host ""
    Write-Host "====================================================================="
    Write-Success "所有扫描完成!"
    Write-Host "====================================================================="
    Write-Host ""
    Write-Host "报告已保存到：$ReportDir"
    Write-Host ""
    Write-Host "查看报告:" -ForegroundColor Yellow
    Write-Host "  cd $ReportDir"
    Write-Host "  start summary_${Date}.md  # Windows"
    Write-Host "  xdg-open summary_${Date}.md  # Linux"
    Write-Host ""
}

# 执行主函数
Main
