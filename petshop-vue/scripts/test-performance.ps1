# 性能测试脚本
# 用于测试应用性能指标

param(
    [string]$TestType = "all",
    [int]$Iterations = 3,
    [switch]$GenerateReport
)

$ErrorActionPreference = "Stop"

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $color = switch ($Level) {
        "ERROR" { "Red" }
        "WARN" { "Yellow" }
        "SUCCESS" { "Green" }
        default { "White" }
    }
    Write-Host "[$timestamp] [$Level] $Message" -ForegroundColor $color
}

function Measure-Performance {
    param(
        [scriptblock]$ScriptBlock,
        [string]$TestName,
        [int]$Iterations = 3
    )
    
    $times = @()
    $memoryUsages = @()
    
    Write-Log "运行性能测试：$TestName（迭代次数：$Iterations）"
    
    for ($i = 1; $i -le $Iterations; $i++) {
        Write-Log "  迭代 $i/$Iterations..."
        
        $beforeMemory = [System.GC]::GetTotalMemory($false)
        $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
        
        try {
            & $ScriptBlock
            $stopwatch.Stop()
            $afterMemory = [System.GC]::GetTotalMemory($false)
            
            $elapsedMs = $stopwatch.ElapsedMilliseconds
            $memoryUsed = [Math]::Round(($afterMemory - $beforeMemory) / 1MB, 2)
            
            $times += $elapsedMs
            $memoryUsages += $memoryUsed
            
            Write-Log "    耗时：$elapsedMs ms，内存：$memoryUsed MB"
        }
        catch {
            $stopwatch.Stop()
            Write-Log "    测试失败：$_" "ERROR"
            return $null
        }
    }
    
    $avgTime = [Math]::Round(($times | Measure-Object -Average).Average, 2)
    $minTime = [Math]::Round(($times | Measure-Object -Minimum).Minimum, 2)
    $maxTime = [Math]::Round(($times | Measure-Object -Maximum).Maximum, 2)
    $avgMemory = [Math]::Round(($memoryUsages | Measure-Object -Average).Average, 2)
    
    return @{
        TestName = $TestName
        Iterations = $Iterations
        AverageTime = $avgTime
        MinTime = $minTime
        MaxTime = $maxTime
        AverageMemory = $avgMemory
        AllTimes = $times
        AllMemoryUsages = $memoryUsages
    }
}

function Test-StartupPerformance {
    Write-Log "========== 应用启动性能测试 =========="
    
    $result = Measure-Performance -ScriptBlock {
        Push-Location "petshop-vue"
        
        $process = Start-Process -FilePath "npm" -ArgumentList "run", "dev" -PassThru -WindowStyle Hidden
        
        $maxWaitTime = 30000
        $waited = 0
        $interval = 500
        
        while ($waited -lt $maxWaitTime) {
            try {
                $response = Invoke-WebRequest -Uri "http://localhost:5173" -TimeoutSec 1 -ErrorAction SilentlyContinue
                if ($response.StatusCode -eq 200) {
                    break
                }
            }
            catch {
                # 继续等待
            }
            
            Start-Sleep -Milliseconds $interval
            $waited += $interval
        }
        
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        
        Pop-Location
    } -TestName "应用启动" -Iterations $Iterations
    
    return $result
}

function Test-BuildPerformance {
    Write-Log "========== 构建性能测试 =========="
    
    $result = Measure-Performance -ScriptBlock {
        Push-Location "petshop-vue"
        
        Invoke-Expression "npm run build" | Out-Null
        
        Pop-Location
    } -TestName "应用构建" -Iterations $Iterations
    
    return $result
}

function Test-UnitTestPerformance {
    Write-Log "========== 单元测试性能测试 =========="
    
    $result = Measure-Performance -ScriptBlock {
        Push-Location "petshop-vue"
        
        Invoke-Expression "npm run test -- --run" | Out-Null
        
        Pop-Location
    } -TestName "单元测试执行" -Iterations $Iterations
    
    return $result
}

function Test-E2ETestPerformance {
    Write-Log "========== E2E 测试性能测试 =========="
    
    $result = Measure-Performance -ScriptBlock {
        Push-Location "petshop-vue"
        
        Invoke-Expression "npx playwright test --project=chromium" | Out-Null
        
        Pop-Location
    } -TestName "E2E 测试执行" -Iterations $Iterations
    
    return $result
}

function Test-APIResponsePerformance {
    Write-Log "========== API 响应性能测试 =========="
    
    $result = Measure-Performance -ScriptBlock {
        $endpoints = @(
            "/api/health",
            "/api/products",
            "/api/users/profile"
        )
        
        foreach ($endpoint in $endpoints) {
            try {
                $response = Invoke-WebRequest -Uri "http://localhost:8080$endpoint" -TimeoutSec 5 -ErrorAction SilentlyContinue
            }
            catch {
                # 忽略错误
            }
        }
    } -TestName "API 响应" -Iterations $Iterations
    
    return $result
}

function Test-MemoryLeak {
    Write-Log "========== 内存泄漏检测 =========="
    
    $result = Measure-Performance -ScriptBlock {
        Push-Location "petshop-vue"
        
        # 运行多次测试以检测内存泄漏
        for ($i = 0; $i -lt 10; $i++) {
            Invoke-Expression "npm run test -- --run tests/unit" | Out-Null
            [System.GC]::Collect()
            Start-Sleep -Milliseconds 100
        }
        
        Pop-Location
    } -TestName "内存泄漏检测" -Iterations 1
    
    return $result
}

function Generate-PerformanceReport {
    param([array]$Results)
    
    $reportPath = "petshop-vue\test-results\performance-report.md"
    $reportDir = Split-Path $reportPath -Parent
    
    if (-not (Test-Path $reportDir)) {
        New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
    }
    
    $report = @"
# 性能测试报告

生成时间：$(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## 测试结果汇总

| 测试项 | 平均耗时 (ms) | 最小耗时 (ms) | 最大耗时 (ms) | 平均内存 (MB) |
|--------|---------------|---------------|---------------|---------------|
"@
    
    foreach ($result in $Results) {
        if ($result) {
            $report += "`n| $($result.TestName) | $($result.AverageTime) | $($result.MinTime) | $($result.MaxTime) | $($result.AverageMemory) |"
        }
    }
    
    $report += @"

## 详细数据

"@
    
    foreach ($result in $Results) {
        if ($result) {
            $report += @"

### $($result.TestName)

- 迭代次数：$($result.Iterations)
- 平均耗时：$($result.AverageTime) ms
- 最小耗时：$($result.MinTime) ms
- 最大耗时：$($result.MaxTime) ms
- 平均内存使用：$($result.AverageMemory) MB

#### 每次迭代的详细数据

| 迭代 | 耗时 (ms) | 内存 (MB) |
|------|-----------|-----------|
"@
            
            for ($i = 0; $i -lt $result.AllTimes.Count; $i++) {
                $report += "`n| $($i + 1) | $($result.AllTimes[$i]) | $($result.AllMemoryUsages[$i]) |"
            }
        }
    }
    
    $report | Out-File -FilePath $reportPath -Encoding UTF8
    
    Write-Log "性能报告已生成：$reportPath" "SUCCESS"
}

# 主程序
Write-Log "========== 性能测试脚本 ==========" "INFO"
Write-Log "测试类型：$TestType" "INFO"
Write-Log "迭代次数：$Iterations" "INFO"
Write-Log "生成报告：$GenerateReport" "INFO"
Write-Log "=================================" "INFO"

$results = @()

if ($TestType -eq "all" -or $TestType -eq "startup") {
    $results += Test-StartupPerformance
}

if ($TestType -eq "all" -or $TestType -eq "build") {
    $results += Test-BuildPerformance
}

if ($TestType -eq "all" -or $TestType -eq "unit") {
    $results += Test-UnitTestPerformance
}

if ($TestType -eq "all" -or $TestType -eq "e2e") {
    $results += Test-E2ETestPerformance
}

if ($TestType -eq "all" -or $TestType -eq "api") {
    $results += Test-APIResponsePerformance
}

if ($TestType -eq "all" -or $TestType -eq "memory") {
    $results += Test-MemoryLeak
}

Write-Log "`n========== 性能测试结果汇总 ==========" "INFO"

foreach ($result in $results) {
    if ($result) {
        Write-Log "$($result.TestName)：" "INFO"
        Write-Log "  平均耗时：$($result.AverageTime) ms" "INFO"
        Write-Log "  最小耗时：$($result.MinTime) ms" "INFO"
        Write-Log "  最大耗时：$($result.MaxTime) ms" "INFO"
        Write-Log "  平均内存：$($result.AverageMemory) MB" "INFO"
    }
}

if ($GenerateReport) {
    Generate-PerformanceReport -Results $results
}

Write-Log "`n性能测试完成！" "SUCCESS"
