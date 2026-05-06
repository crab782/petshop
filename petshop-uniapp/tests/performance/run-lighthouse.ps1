# Lighthouse 性能测试脚本
# 用于运行 Lighthouse 性能测试并生成报告

param(
    [string]$Url = "http://localhost:5173",
    [string]$OutputDir = ".\tests\performance\reports",
    [string]$ConfigPath = ".\tests\performance\lighthouse-config.json",
    [switch]$Mobile,
    [switch]$Desktop,
    [int]$Runs = 3
)

# 检查是否安装了 Lighthouse CLI
try {
    $lighthouseVersion = lighthouse --version
    Write-Host "Lighthouse 版本：$lighthouseVersion" -ForegroundColor Green
} catch {
    Write-Host "未找到 Lighthouse CLI，正在安装..." -ForegroundColor Yellow
    npm install -g lighthouse
}

# 创建输出目录
if (!(Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir | Out-Null
    Write-Host "创建输出目录：$OutputDir" -ForegroundColor Green
}

# 设置设备类型
$chromeFlags = ""
if ($Mobile) {
    $chromeFlags = "--chrome-flags='--window-size=412,823'"
    Write-Host "使用移动设备模式" -ForegroundColor Cyan
} elseif ($Desktop) {
    $chromeFlags = "--chrome-flags='--window-size=1920,1080'"
    Write-Host "使用桌面设备模式" -ForegroundColor Cyan
} else {
    # 默认同时测试移动和桌面
    $chromeFlags = ""
}

# 测试的 URL 列表
$testUrls = @(
    "/",
    "/pages/product/list",
    "/pages/cart/index",
    "/pages/order/list",
    "/pages/appointment/list",
    "/pages/user/index",
    "/pages/product/detail?id=1",
    "/pages/order/confirm"
)

# 时间戳
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "开始 Lighthouse 性能测试" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "测试 URL: $Url" -ForegroundColor Cyan
Write-Host "输出目录：$OutputDir" -ForegroundColor Cyan
Write-Host "运行次数：$Runs" -ForegroundColor Cyan
Write-Host "时间戳：$timestamp" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 存储测试结果
$results = @()

foreach ($testUrl in $testUrls) {
    $fullUrl = if ($testUrl -eq "/") { $Url } else { "$Url$testUrl" }
    $pageName = $testUrl -replace '/', '-' -replace '^-', ''
    if ([string]::IsNullOrWhiteSpace($pageName)) { $pageName = "home" }
    
    Write-Host "`n测试页面：$pageName" -ForegroundColor Yellow
    Write-Host "完整 URL: $fullUrl" -ForegroundColor Gray
    
    for ($i = 1; $i -le $Runs; $i++) {
        Write-Host "  运行 $i/$Runs..." -ForegroundColor Gray
        
        $outputPath = Join-Path $OutputDir "lighthouse-${pageName}-run${i}-${timestamp}"
        
        # 运行 Lighthouse
        $command = "lighthouse $fullUrl --output html,json --output-path $outputPath --quiet"
        
        if ($ConfigPath -and (Test-Path $ConfigPath)) {
            $command += " --config-path $ConfigPath"
        }
        
        if ($chromeFlags) {
            $command += " $chromeFlags"
        }
        
        try {
            Invoke-Expression $command
            
            # 读取 JSON 报告
            $jsonPath = "$outputPath.report.json"
            if (Test-Path $jsonPath) {
                $jsonContent = Get-Content $jsonPath -Raw | ConvertFrom-Json
                
                $result = [PSCustomObject]@{
                    Page = $pageName
                    Run = $i
                    Timestamp = $timestamp
                    PerformanceScore = $jsonContent.categories.performance.score
                    AccessibilityScore = $jsonContent.categories.accessibility.score
                    BestPracticesScore = $jsonContent.categories.'best-practices'.score
                    SeoScore = $jsonContent.categories.seo.score
                    FCP = $jsonContent.audits.'first-contentful-paint'.numericValue
                    LCP = $jsonContent.audits.'largest-contentful-paint'.numericValue
                    TBT = $jsonContent.audits.'total-blocking-time'.numericValue
                    CLS = $jsonContent.audits.'cumulative-layout-shift'.numericValue
                    SI = $jsonContent.audits.'speed-index'.numericValue
                    TTI = $jsonContent.audits.interactive.numericValue
                }
                
                $results += $result
                Write-Host "  ✓ 完成 - 性能得分：$($result.PerformanceScore * 100)" -ForegroundColor Green
            }
        } catch {
            Write-Host "  ✗ 失败：$_" -ForegroundColor Red
        }
    }
}

# 生成汇总报告
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "生成汇总报告" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if ($results.Count -gt 0) {
    $summaryPath = Join-Path $OutputDir "lighthouse-summary-${timestamp}.csv"
    $results | Export-Csv -Path $summaryPath -NoTypeInformation -Encoding UTF8
    Write-Host "汇总报告已保存至：$summaryPath" -ForegroundColor Green
    
    # 显示统计信息
    Write-Host "`n性能得分统计:" -ForegroundColor Yellow
    $avgPerformance = ($results | Measure-Object -Property PerformanceScore -Average).Average
    Write-Host "  平均性能得分：$([math]::Round($avgPerformance * 100, 2))" -ForegroundColor Cyan
    
    $avgFCP = ($results | Measure-Object -Property FCP -Average).Average
    Write-Host "  平均 FCP: $([math]::Round($avgFCP, 2))ms" -ForegroundColor Cyan
    
    $avgLCP = ($results | Measure-Object -Property LCP -Average).Average
    Write-Host "  平均 LCP: $([math]::Round($avgLCP, 2))ms" -ForegroundColor Cyan
    
    $avgTBT = ($results | Measure-Object -Property TBT -Average).Average
    Write-Host "  平均 TBT: $([math]::Round($avgTBT, 2))ms" -ForegroundColor Cyan
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "测试完成" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
