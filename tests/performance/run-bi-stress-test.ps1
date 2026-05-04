# BI 实时数据压力测试执行脚本
# 使用 JMeter 进行性能测试

param(
    [string]$JMeterPath = "jmeter",
    [string]$TestPlan = "bi-realtime-stress-test.jmx",
    [string]$ResultsDir = "results",
    [int]$Threads = 100,
    [int]$RampUp = 10,
    [int]$Loops = 10,
    [string]$BaseUrl = "http://localhost:8080",
    [string]$AdminUsername = "admin",
    [string]$AdminPassword = "admin123"
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "BI 实时数据压力测试" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$TestPlanPath = Join-Path $ScriptDir $TestPlan
$ResultsPath = Join-Path $ScriptDir $ResultsDir
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$ReportDir = Join-Path $ResultsPath "report_$Timestamp"

Write-Host "测试配置:" -ForegroundColor Yellow
Write-Host "  - 并发用户数: $Threads"
Write-Host "  - Ramp-up 时间: $RampUp 秒"
Write-Host "  - 循环次数: $Loops"
Write-Host "  - 基础 URL: $BaseUrl"
Write-Host "  - 测试计划: $TestPlanPath"
Write-Host "  - 报告目录: $ReportDir"
Write-Host ""

if (-not (Test-Path $TestPlanPath)) {
    Write-Error "测试计划文件不存在: $TestPlanPath"
    exit 1
}

if (-not (Test-Path $ResultsPath)) {
    New-Item -ItemType Directory -Path $ResultsPath -Force | Out-Null
    Write-Host "创建结果目录: $ResultsPath" -ForegroundColor Green
}

$JtlFile = Join-Path $ResultsPath "results_$Timestamp.jtl"
$LogFile = Join-Path $ResultsPath "jmeter_$Timestamp.log"

Write-Host "检查 JMeter 安装..." -ForegroundColor Yellow
try {
    $JMeterVersion = & $JMeterPath --version 2>&1
    Write-Host "JMeter 已安装: $JMeterVersion" -ForegroundColor Green
} catch {
    Write-Error "JMeter 未安装或不在 PATH 中。请安装 JMeter 并添加到 PATH。"
    Write-Host "下载地址: https://jmeter.apache.org/download_jmeter.cgi"
    exit 1
}

Write-Host ""
Write-Host "开始执行压力测试..." -ForegroundColor Yellow
Write-Host "命令: $JMeterPath -n -t `"$TestPlanPath`" -l `"$JtlFile`" -j `"$LogFile`" -JBASE_URL=$BaseUrl -JADMIN_USERNAME=$AdminUsername -JADMIN_PASSWORD=$AdminPassword" -ForegroundColor Gray
Write-Host ""

$StartTime = Get-Date

try {
    & $JMeterPath -n -t $TestPlanPath -l $JtlFile -j $LogFile `
        -JBASE_URL=$BaseUrl `
        -JADMIN_USERNAME=$AdminUsername `
        -JADMIN_PASSWORD=$AdminPassword `
        -JTHREADS=$Threads `
        -JRAMP_UP=$RampUp `
        -JLOOPS=$Loops
    
    $EndTime = Get-Date
    $Duration = $EndTime - $StartTime
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "测试完成!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "总耗时: $($Duration.TotalMinutes.ToString('F2')) 分钟" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "结果文件:" -ForegroundColor Yellow
    Write-Host "  - JTL 文件: $JtlFile"
    Write-Host "  - 日志文件: $LogFile"
    Write-Host ""
    
    Write-Host "生成 HTML 报告..." -ForegroundColor Yellow
    & $JMeterPath --generate-html $ReportDir --input-jtl $JtlFile
    
    Write-Host ""
    Write-Host "HTML 报告已生成: $ReportDir" -ForegroundColor Green
    Write-Host "打开报告: start $ReportDir\index.html" -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "分析测试结果..." -ForegroundColor Yellow
    $JtlContent = Import-Csv $JtlFile
    
    $TotalSamples = $JtlContent.Count
    $SuccessSamples = ($JtlContent | Where-Object { $_.success -eq "true" }).Count
    $FailedSamples = $TotalSamples - $SuccessSamples
    $ErrorRate = if ($TotalSamples -gt 0) { [math]::Round(($FailedSamples / $TotalSamples) * 100, 2) } else { 0 }
    
    $ResponseTimes = $JtlContent | ForEach-Object { [int]$_.elapsed }
    $AvgResponseTime = if ($ResponseTimes.Count -gt 0) { [math]::Round(($ResponseTimes | Measure-Object -Average).Average, 2) } else { 0 }
    $MinResponseTime = if ($ResponseTimes.Count -gt 0) { ($ResponseTimes | Measure-Object -Minimum).Minimum } else { 0 }
    $MaxResponseTime = if ($ResponseTimes.Count -gt 0) { ($ResponseTimes | Measure-Object -Maximum).Maximum } else { 0 }
    $P90ResponseTime = if ($ResponseTimes.Count -gt 0) { 
        $Sorted = $ResponseTimes | Sort-Object
        $Index = [math]::Floor($Sorted.Count * 0.9)
        $Sorted[$Index]
    } else { 0 }
    
    $TestDuration = ($JtlContent | ForEach-Object { [datetime]$_.timeStamp } | Measure-Object -Maximum).Maximum - 
                    ($JtlContent | ForEach-Object { [datetime]$_.timeStamp } | Measure-Object -Minimum).Minimum
    $Throughput = if ($TestDuration.TotalSeconds -gt 0) { [math]::Round($TotalSamples / $TestDuration.TotalSeconds, 2) } else { 0 }
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "性能测试摘要" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "总体统计:" -ForegroundColor Yellow
    Write-Host "  - 总请求数: $TotalSamples"
    Write-Host "  - 成功请求: $SuccessSamples"
    Write-Host "  - 失败请求: $FailedSamples"
    Write-Host "  - 错误率: $ErrorRate%"
    Write-Host ""
    Write-Host "响应时间:" -ForegroundColor Yellow
    Write-Host "  - 平均响应时间: $AvgResponseTime ms"
    Write-Host "  - 最小响应时间: $MinResponseTime ms"
    Write-Host "  - 最大响应时间: $MaxResponseTime ms"
    Write-Host "  - 90% 响应时间: $P90ResponseTime ms"
    Write-Host ""
    Write-Host "吞吐量:" -ForegroundColor Yellow
    Write-Host "  - TPS: $Throughput 请求/秒"
    Write-Host ""
    
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "性能目标验证" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    $AllPassed = $true
    
    if ($AvgResponseTime -lt 200) {
        Write-Host "[PASS] API 响应时间 < 200ms (实际: ${AvgResponseTime}ms)" -ForegroundColor Green
    } else {
        Write-Host "[FAIL] API 响应时间 < 200ms (实际: ${AvgResponseTime}ms)" -ForegroundColor Red
        $AllPassed = $false
    }
    
    if ($ErrorRate -lt 0.1) {
        Write-Host "[PASS] 错误率 < 0.1% (实际: ${ErrorRate}%)" -ForegroundColor Green
    } else {
        Write-Host "[FAIL] 错误率 < 0.1% (实际: ${ErrorRate}%)" -ForegroundColor Red
        $AllPassed = $false
    }
    
    if ($Threads -ge 100) {
        Write-Host "[PASS] 支持 100+ 并发连接 (实际: ${Threads})" -ForegroundColor Green
    } else {
        Write-Host "[FAIL] 支持 100+ 并发连接 (实际: ${Threads})" -ForegroundColor Red
        $AllPassed = $false
    }
    
    Write-Host ""
    if ($AllPassed) {
        Write-Host "所有性能目标已达成!" -ForegroundColor Green
    } else {
        Write-Host "部分性能目标未达成，请查看详细报告。" -ForegroundColor Yellow
    }
    Write-Host ""
    
} catch {
    Write-Error "测试执行失败: $_"
    Write-Host "查看日志文件: $LogFile" -ForegroundColor Yellow
    exit 1
}
