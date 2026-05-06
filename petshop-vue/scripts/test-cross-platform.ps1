# 跨平台测试脚本
# 用于在不同操作系统上运行测试

param(
    [string]$Platform = "all",
    [string]$TestType = "all",
    [switch]$Verbose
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

function Test-Platform {
    param([string]$TargetPlatform)
    
    $currentPlatform = switch ($true) {
        $IsWindows { "windows" }
        $IsLinux { "linux" }
        $IsMacOS { "macos" }
        default { "unknown" }
    }
    
    if ($TargetPlatform -ne "all" -and $TargetPlatform -ne $currentPlatform) {
        Write-Log "跳过 $TargetPlatform 平台测试（当前平台：$currentPlatform）" "WARN"
        return $false
    }
    
    return $true
}

function Run-UnitTests {
    Write-Log "开始运行单元测试..."
    
    try {
        Push-Location "petshop-vue"
        
        $command = "npm run test"
        if ($Verbose) {
            $command += " -- --reporter=verbose"
        }
        
        Invoke-Expression $command
        
        if ($LASTEXITCODE -eq 0) {
            Write-Log "单元测试通过" "SUCCESS"
            return $true
        } else {
            Write-Log "单元测试失败" "ERROR"
            return $false
        }
    }
    catch {
        Write-Log "单元测试执行出错：$_" "ERROR"
        return $false
    }
    finally {
        Pop-Location
    }
}

function Run-IntegrationTests {
    Write-Log "开始运行集成测试..."
    
    try {
        Push-Location "petshop-vue"
        
        $command = "npm run test -- tests/integration"
        if ($Verbose) {
            $command += " --reporter=verbose"
        }
        
        Invoke-Expression $command
        
        if ($LASTEXITCODE -eq 0) {
            Write-Log "集成测试通过" "SUCCESS"
            return $true
        } else {
            Write-Log "集成测试失败" "ERROR"
            return $false
        }
    }
    catch {
        Write-Log "集成测试执行出错：$_" "ERROR"
        return $false
    }
    finally {
        Pop-Location
    }
}

function Run-E2ETests {
    param([string]$Platform)
    
    Write-Log "开始运行 E2E 测试（平台：$Platform）..."
    
    try {
        Push-Location "petshop-vue"
        
        $browsers = @()
        
        switch ($Platform) {
            "windows" {
                $browsers = @("chromium", "firefox")
            }
            "linux" {
                $browsers = @("chromium", "firefox")
            }
            "macos" {
                $browsers = @("chromium", "firefox", "webkit")
            }
            default {
                $browsers = @("chromium", "firefox", "webkit")
            }
        }
        
        $allPassed = $true
        
        foreach ($browser in $browsers) {
            Write-Log "在 $browser 浏览器上运行测试..."
            
            $command = "npx playwright test --project=$browser"
            if ($Verbose) {
                $command += " --debug"
            }
            
            Invoke-Expression $command
            
            if ($LASTEXITCODE -ne 0) {
                Write-Log "$browser 浏览器测试失败" "ERROR"
                $allPassed = $false
            } else {
                Write-Log "$browser 浏览器测试通过" "SUCCESS"
            }
        }
        
        return $allPassed
    }
    catch {
        Write-Log "E2E 测试执行出错：$_" "ERROR"
        return $false
    }
    finally {
        Pop-Location
    }
}

function Run-CrossPlatformTests {
    param([string]$Platform)
    
    Write-Log "开始运行跨平台测试..."
    
    $results = @{
        "Unit" = $false
        "Integration" = $false
        "E2E" = $false
    }
    
    if ($TestType -eq "all" -or $TestType -eq "unit") {
        $results["Unit"] = Run-UnitTests
    }
    
    if ($TestType -eq "all" -or $TestType -eq "integration") {
        $results["Integration"] = Run-IntegrationTests
    }
    
    if ($TestType -eq "all" -or $TestType -eq "e2e") {
        $results["E2E"] = Run-E2ETests -Platform $Platform
    }
    
    Write-Log "`n========== 测试结果汇总 ==========" "INFO"
    foreach ($key in $results.Keys) {
        $status = if ($results[$key]) { "通过" } else { "失败" }
        $level = if ($results[$key]) { "SUCCESS" } else { "ERROR" }
        Write-Log "$key 测试：$status" $level
    }
    
    $allPassed = $results.Values -notcontains $false
    
    if ($allPassed) {
        Write-Log "`n所有测试通过！" "SUCCESS"
        return 0
    } else {
        Write-Log "`n部分测试失败！" "ERROR"
        return 1
    }
}

# 主程序
Write-Log "========== 跨平台测试脚本 ==========" "INFO"
Write-Log "目标平台：$Platform" "INFO"
Write-Log "测试类型：$TestType" "INFO"
Write-Log "详细模式：$Verbose" "INFO"
Write-Log "=================================" "INFO"

if (-not (Test-Platform -TargetPlatform $Platform)) {
    exit 0
}

$currentPlatform = switch ($true) {
    $IsWindows { "windows" }
    $IsLinux { "linux" }
    $IsMacOS { "macos" }
    default { "unknown" }
}

Write-Log "当前平台：$currentPlatform" "INFO"

$exitCode = Run-CrossPlatformTests -Platform $currentPlatform

exit $exitCode
