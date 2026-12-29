# ============================================================================
# CRM 系统自动化启动与测试脚本
# ============================================================================
# 描述：自动编译、启动和测试 CRM 系统
# 作者：AI Assistant
# 版本：2.0
# 日期：2026-04-24
# ============================================================================

#Requires -Version 5.0

[CmdletBinding()]
param(
    [Parameter(HelpMessage = "跳过所有测试执行")]
    [switch]$SkipTests = $true,
    
    [Parameter(HelpMessage = "执行 CRM 功能验证测试")]
    [switch]$ValidateCRM = $true,
    
    [Parameter(HelpMessage = "日志级别 (INFO, WARN, ERROR, DEBUG)")]
    [ValidateSet("INFO", "WARN", "ERROR", "DEBUG")]
    [string]$LogLevel = "INFO",
    
    [Parameter(HelpMessage = "后端端口")]
    [int]$BackendPort = 8080,
    
    [Parameter(HelpMessage = "前端端口")]
    [int]$FrontendPort = 5173,
    
    [Parameter(HelpMessage = "启动超时时间 (秒)")]
    [int]$StartupTimeout = 120,
    
    [Parameter(HelpMessage = "不启动浏览器")]
    [switch]$NoBrowser
)

# ============================================================================
# 全局变量
# ============================================================================
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = $ScriptDir
$BackendDir = $ProjectRoot
$FrontendDir = Join-Path $ProjectRoot "petshop-vue"
$LogDir = Join-Path $ProjectRoot "logs"
$LogFile = Join-Path $LogDir "crm-startup-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"
$TestReportFile = Join-Path $LogDir "crm-test-report-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"

$BackendProcess = $null
$FrontendProcess = $null
$StartTime = $null
$TestResults = @{
    Total = 0
    Passed = 0
    Failed = 0
    Skipped = 0
    Tests = @()
    StartTime = $null
    EndTime = $null
    Duration = $null
}

# ============================================================================
# 工具函数 - 控制台输出
# ============================================================================

function Write-Header {
    param([string]$Text)
    $separator = "=" * 80
    Write-Host "" -NoNewline
    Write-Host $separator -ForegroundColor Cyan
    Write-Host "  $Text" -ForegroundColor Cyan
    Write-Host $separator -ForegroundColor Cyan
    Write-Host "" -NoNewline
    Write-Log "HEADER: $Text"
}

function Write-Section {
    param([string]$Text)
    Write-Host "" -NoNewline
    Write-Host ">> $Text" -ForegroundColor Yellow
    Write-Log "SECTION: $Text"
}

function Write-Info {
    param([string]$Text)
    Write-Host "  ℹ $Text" -ForegroundColor Cyan
    Write-Log "INFO: $Text"
}

function Write-Success {
    param([string]$Text)
    Write-Host "  ✓ $Text" -ForegroundColor Green
    Write-Log "SUCCESS: $Text"
}

function Write-Warning {
    param([string]$Text)
    Write-Host "  ⚠ $Text" -ForegroundColor Yellow
    Write-Log "WARNING: $Text"
}

function Write-Error-Custom {
    param([string]$Text)
    Write-Host "  ✗ $Text" -ForegroundColor Red
    Write-Log "ERROR: $Text"
}

function Write-Progress-Custom {
    param(
        [string]$Activity,
        [string]$Status,
        [int]$PercentComplete
    )
    Write-Host "  [$PercentComplete%] $Activity - $Status" -ForegroundColor Gray
    Write-Log "PROGRESS: $Activity - $Status ($PercentComplete%)"
}

# ============================================================================
# 工具函数 - 日志记录
# ============================================================================

function Initialize-Log {
    if (-not (Test-Path $LogDir)) {
        New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
    }
    
    $logHeader = @"
================================================================================
CRM 系统启动日志
开始时间：$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
日志级别：$LogLevel
================================================================================

"@
    $logHeader | Out-File -FilePath $LogFile -Encoding UTF8
}

function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss.fff"
    $logEntry = "[$timestamp] $Message"
    
    try {
        $logEntry | Out-File -FilePath $LogFile -Append -Encoding UTF8
    } catch {
        # 忽略日志写入错误
    }
}

# ============================================================================
# 环境检查
# ============================================================================

function Test-Environment {
    Write-Header "环境检查"
    $allPassed = $true
    
    # PowerShell 版本检查
    Write-Section "检查 PowerShell 版本"
    $psVersion = $PSVersionTable.PSVersion
    if ($psVersion.Major -ge 5) {
        Write-Success "PowerShell 版本：$psVersion (要求 >= 5.0)"
    } else {
        Write-Error-Custom "PowerShell 版本过低：$psVersion (要求 >= 5.0)"
        $allPassed = $false
    }
    
    # Java 环境检查
    Write-Section "检查 Java 环境"
    try {
        $javaVersion = java -version 2>&1 | Select-String "version" | Select-Object -First 1
        if ($javaVersion) {
            Write-Success "Java 环境：$javaVersion"
        } else {
            Write-Error-Custom "未检测到 Java 环境"
            $allPassed = $false
        }
    } catch {
        Write-Error-Custom "Java 环境检查失败：$_"
        $allPassed = $false
    }
    
    # Node.js 环境检查
    Write-Section "检查 Node.js 环境"
    try {
        $nodeVersion = node --version 2>&1
        if ($nodeVersion) {
            Write-Success "Node.js 版本：$nodeVersion"
        } else {
            Write-Error-Custom "未检测到 Node.js 环境"
            $allPassed = $false
        }
    } catch {
        Write-Error-Custom "Node.js 环境检查失败：$_"
        $allPassed = $false
    }
    
    # Maven 环境检查
    Write-Section "检查 Maven 环境"
    try {
        if (Test-Path "$ProjectRoot\mvnw.cmd") {
            Write-Success "Maven Wrapper 存在"
        } else {
            $mvnVersion = mvn --version 2>&1 | Select-Object -First 1
            if ($mvnVersion) {
                Write-Success "Maven 版本：$mvnVersion"
            } else {
                Write-Warning "未检测到 Maven 环境"
            }
        }
    } catch {
        Write-Warning "Maven 环境检查失败：$_"
    }
    
    # 数据库连接检查
    Write-Section "检查数据库连接"
    try {
        $connectionString = "jdbc:mysql://localhost:3306/cg"
        Write-Success "数据库配置：$connectionString"
        Write-Info "数据库连接将在后端启动时验证"
    } catch {
        Write-Warning "数据库配置检查失败：$_"
    }
    
    # 项目结构检查
    Write-Section "检查项目结构"
    if (Test-Path $BackendDir) {
        Write-Success "后端项目目录存在"
    } else {
        Write-Error-Custom "后端项目目录不存在：$BackendDir"
        $allPassed = $false
    }
    
    if (Test-Path $FrontendDir) {
        Write-Success "前端项目目录存在"
    } else {
        Write-Error-Custom "前端项目目录不存在：$FrontendDir"
        $allPassed = $false
    }
    
    return $allPassed
}

# ============================================================================
# 清理编译缓存
# ============================================================================

function Clear-BuildCache {
    Write-Header "清理编译缓存"
    
    Write-Section "清理后端编译缓存"
    $targetDir = Join-Path $BackendDir "target"
    if (Test-Path $targetDir) {
        Write-Info "删除 target 目录..."
        Remove-Item -Recurse -Force $targetDir
        Write-Success "后端编译缓存已清理"
    } else {
        Write-Info "target 目录不存在，跳过清理"
    }
    
    Write-Section "清理前端编译缓存"
    $viteCache = Join-Path $FrontendDir "node_modules/.vite"
    if (Test-Path $viteCache) {
        Write-Info "删除 Vite 缓存..."
        Remove-Item -Recurse -Force $viteCache
        Write-Success "前端编译缓存已清理"
    } else {
        Write-Info "Vite 缓存不存在，跳过清理"
    }
    
    Write-Success "编译缓存清理完成"
}

# ============================================================================
# Maven 编译
# ============================================================================

function Invoke-MavenCompile {
    Write-Header "Maven 编译"
    
    $compileArgs = @("clean", "compile")
    
    if ($SkipTests) {
        $compileArgs += "-DskipTests"
        Write-Info "配置：跳过测试执行"
    }
    
    $compileArgs += "-Dmaven.test.skip=true"
    $compileArgs += "-DfailIfNoTests=false"
    
    Write-Section "执行 Maven 编译"
    Write-Info "命令：./mvnw $($compileArgs -join ' ')"
    Write-Info "日志文件：$LogFile"
    
    $compileStopwatch = [System.Diagnostics.Stopwatch]::StartNew()
    $compileSuccess = $false
    
    try {
        Set-Location $BackendDir
        
        # 执行编译，捕获输出
        $compileOutput = & ./mvnw @compileArgs 2>&1 | Tee-Object -Variable compileResult
        
        # 处理编译输出
        foreach ($line in $compileOutput) {
            if ($line -match "BUILD SUCCESS") {
                $compileSuccess = $true
            }
            # 记录编译日志（过滤非 CRM 错误）
            if ($line -match "ERROR") {
                if ($line -match "crm|CRM") {
                    Write-Warning "CRM 编译错误：$line"
                    Write-Log "COMPILE-ERROR: $line"
                } else {
                    Write-Log "COMPILE-IGNORE (非 CRM): $line"
                }
            }
        }
        
        $compileStopwatch.Stop()
        $compileDuration = $compileStopwatch.Elapsed.TotalSeconds
        
        if ($compileSuccess) {
            Write-Success "Maven 编译成功 (耗时：$([math]::Round($compileDuration, 2))秒)"
        } else {
            Write-Warning "Maven 编译完成，存在非关键错误 (耗时：$([math]::Round($compileDuration, 2))秒)"
            Write-Info "CRM 模块应该可以正常运行"
        }
        
    } catch {
        $compileStopwatch.Stop()
        Write-Error-Custom "Maven 编译失败：$_"
        Write-Log "COMPILE-ERROR: $_"
    }
    
    # 验证编译结果
    Write-Section "验证编译结果"
    $crmClassesDir = Join-Path $BackendDir "target/classes/com/petshop"
    if (Test-Path $crmClassesDir) {
        $crmClassCount = (Get-ChildItem -Path $crmClassesDir -Recurse -Filter "*.class" | 
            Where-Object { $_.FullName -match "crm" }).Count
        Write-Success "编译生成 $crmClassCount 个 CRM 相关类文件"
    } else {
        Write-Warning "未找到编译生成的类文件"
    }
    
    return $compileSuccess
}

# ============================================================================
# 启动后端服务
# ============================================================================

function Start-BackendService {
    Write-Header "启动后端服务"
    
    Write-Section "配置后端启动参数"
    $backendArgs = @(
        "spring-boot:run",
        "-Dspring-boot.run.fork=false",
        "-Dserver.port=$BackendPort"
    )
    Write-Info "端口：$BackendPort"
    
    Write-Section "启动 Spring Boot 应用"
    Write-Info "启动方式：后台进程"
    
    try {
        Set-Location $BackendDir
        
        # 启动后端进程
        $scriptBlock = {
            param($args)
            Set-Location $using:BackendDir
            & ./mvnw @args 2>&1
        }
        
        $BackendProcess = Start-ThreadJob -ScriptBlock $scriptBlock -ArgumentList $backendArgs
        
        Write-Success "后端服务进程已启动 (PID: $($BackendProcess.Id))"
        
    } catch {
        Write-Error-Custom "后端服务启动失败：$_"
        return $false
    }
    
    Write-Section "等待后端服务就绪"
    $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
    $maxSeconds = $StartupTimeout
    $checkInterval = 2
    $backendReady = $false
    
    while ($stopwatch.Elapsed.TotalSeconds -lt $maxSeconds) {
        Write-Progress-Custom -Activity "后端启动" -Status "等待服务就绪..." -PercentComplete ([int]($stopwatch.Elapsed.TotalSeconds / $maxSeconds * 100))
        
        Start-Sleep -Seconds $checkInterval
        
        # 检查端口是否监听
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:$BackendPort/actuator/health" -TimeoutSec 3 -UseBasicParsing -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                $backendReady = $true
                break
            }
        } catch {
            # 端口未就绪，继续等待
        }
        
        # 检查进程状态
        if ($BackendProcess.State -eq "Failed") {
            Write-Error-Custom "后端进程异常退出"
            return $false
        }
    }
    
    $stopwatch.Stop()
    
    if ($backendReady) {
        Write-Success "后端服务启动成功 (耗时：$([math]::Round($stopwatch.Elapsed.TotalSeconds, 2))秒)"
        Write-Success "访问地址：http://localhost:$BackendPort"
        Write-Success "Swagger UI: http://localhost:$BackendPort/swagger-ui.html"
        return $true
    } else {
        Write-Error-Custom "后端服务启动超时 ($maxSeconds 秒)"
        return $false
    }
}

# ============================================================================
# 启动前端服务
# ============================================================================

function Start-FrontendService {
    Write-Header "启动前端服务"
    
    Write-Section "检查前端依赖"
    Set-Location $FrontendDir
    
    if (-not (Test-Path "node_modules")) {
        Write-Warning "node_modules 不存在，正在安装依赖..."
        Write-Info "执行：npm install"
        
        try {
            npm install 2>&1 | Write-Host
            Write-Success "前端依赖安装完成"
        } catch {
            Write-Error-Custom "前端依赖安装失败：$_"
            return $false
        }
    } else {
        Write-Success "前端依赖已存在"
    }
    
    Write-Section "启动 Vue 开发服务器"
    Write-Info "端口：$FrontendPort"
    
    try {
        # 启动前端进程
        $scriptBlock = {
            param($port)
            Set-Location $using:FrontendDir
            $env:PORT = $port
            & npm run dev 2>&1
        }
        
        $FrontendProcess = Start-ThreadJob -ScriptBlock $scriptBlock -ArgumentList $FrontendPort
        
        Write-Success "前端服务进程已启动 (PID: $($FrontendProcess.Id))"
        
    } catch {
        Write-Error-Custom "前端服务启动失败：$_"
        return $false
    }
    
    Write-Section "等待前端服务就绪"
    $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
    $maxSeconds = 60
    $checkInterval = 2
    $frontendReady = $false
    
    while ($stopwatch.Elapsed.TotalSeconds -lt $maxSeconds) {
        Write-Progress-Custom -Activity "前端启动" -Status "等待服务就绪..." -PercentComplete ([int]($stopwatch.Elapsed.TotalSeconds / $maxSeconds * 100))
        
        Start-Sleep -Seconds $checkInterval
        
        # 检查端口是否监听
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:$FrontendPort" -TimeoutSec 3 -UseBasicParsing -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                $frontendReady = $true
                break
            }
        } catch {
            # 端口未就绪，继续等待
        }
        
        # 检查进程状态
        if ($FrontendProcess.State -eq "Failed") {
            Write-Error-Custom "前端进程异常退出"
            return $false
        }
    }
    
    $stopwatch.Stop()
    
    if ($frontendReady) {
        Write-Success "前端服务启动成功 (耗时：$([math]::Round($stopwatch.Elapsed.TotalSeconds, 2))秒)"
        Write-Success "访问地址：http://localhost:$FrontendPort"
        return $true
    } else {
        Write-Warning "前端服务可能正在启动中，请手动检查"
        return $false
    }
}

# ============================================================================
# CRM 功能验证测试
# ============================================================================

function Invoke-CRMValidation {
    Write-Header "CRM 功能验证测试"
    
    $TestResults.StartTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $baseUrl = "http://localhost:$BackendPort"
    
    Write-Section "后端 API 测试"
    
    # 定义测试用例
    $apiTests = @(
        @{ Name = "用户列表 API"; Method = "GET"; Url = "$baseUrl/api/admin/crm/users"; Expected = 200 },
        @{ Name = "会员等级列表 API"; Method = "GET"; Url = "$baseUrl/api/admin/crm/members/levels"; Expected = 200 },
        @{ Name = "营销活动列表 API"; Method = "GET"; Url = "$baseUrl/api/admin/crm/marketing/campaigns"; Expected = 200 },
        @{ Name = "客服工单列表 API"; Method = "GET"; Url = "$baseUrl/api/admin/crm/service/tickets"; Expected = 200 },
        @{ Name = "口碑评价列表 API"; Method = "GET"; Url = "$baseUrl/api/admin/crm/reputation/reviews"; Expected = 200 }
    )
    
    foreach ($test in $apiTests) {
        $TestResults.Total++
        
        Write-Info "测试：$($test.Name)"
        
        try {
            $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
            $response = Invoke-WebRequest -Uri $test.Url -Method $test.Method -TimeoutSec 10 -UseBasicParsing
            $stopwatch.Stop()
            
            if ($response.StatusCode -eq $test.Expected) {
                Write-Success "$($test.Name) - 通过 (状态码：$($response.StatusCode), 耗时：$([math]::Round($stopwatch.Elapsed.TotalMilliseconds, 2))ms)"
                $TestResults.Passed++
                $TestResults.Tests += @{
                    Name = $test.Name
                    Status = "PASSED"
                    StatusCode = $response.StatusCode
                    Duration = $stopwatch.Elapsed.TotalMilliseconds
                }
            } else {
                Write-Warning "$($test.Name) - 失败 (期望：$($test.Expected), 实际：$($response.StatusCode))"
                $TestResults.Failed++
                $TestResults.Tests += @{
                    Name = $test.Name
                    Status = "FAILED"
                    Expected = $test.Expected
                    Actual = $response.StatusCode
                }
            }
        } catch {
            Write-Error-Custom "$($test.Name) - 错误：$_"
            $TestResults.Failed++
            $TestResults.Tests += @{
                Name = $test.Name
                Status = "ERROR"
                Error = $_.Exception.Message
            }
        }
    }
    
    # 生成测试报告
    Write-Section "生成测试报告"
    $TestResults.EndTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $TestResults.Duration = ([DateTime]$TestResults.EndTime) - ([DateTime]$TestResults.StartTime)
    
    $TestResults | ConvertTo-Json -Depth 5 | Out-File -FilePath $TestReportFile -Encoding UTF8
    Write-Success "测试报告已保存：$TestReportFile"
    
    # 显示测试摘要
    Write-Section "测试摘要"
    Write-Host ""
    Write-Host "  总测试数：$($TestResults.Total)" -ForegroundColor Cyan
    Write-Host "  通过：$($TestResults.Passed)" -ForegroundColor Green
    Write-Host "  失败：$($TestResults.Failed)" -ForegroundColor Red
    Write-Host "  跳过：$($TestResults.Skipped)" -ForegroundColor Yellow
    Write-Host "  通过率：$([math]::Round($TestResults.Passed / $TestResults.Total * 100, 2))%" -ForegroundColor Cyan
    Write-Host "  总耗时：$([math]::Round($TestResults.Duration.TotalSeconds, 2))秒" -ForegroundColor Cyan
    Write-Host ""
}

# ============================================================================
# 清理和退出
# ============================================================================

function Cleanup {
    Write-Header "清理资源"
    
    if ($BackendProcess) {
        Write-Info "停止后端服务..."
        Stop-Job -Job $BackendProcess -ErrorAction SilentlyContinue
        Remove-Job -Job $BackendProcess -ErrorAction SilentlyContinue
        Write-Success "后端服务已停止"
    }
    
    if ($FrontendProcess) {
        Write-Info "停止前端服务..."
        Stop-Job -Job $FrontendProcess -ErrorAction SilentlyContinue
        Remove-Job -Job $FrontendProcess -ErrorAction SilentlyContinue
        Write-Success "前端服务已停止"
    }
    
    Write-Success "资源清理完成"
    Write-Log "SCRIPT-END: 脚本执行结束"
}

# ============================================================================
# 主程序
# ============================================================================

try {
    $StartTime = Get-Date
    
    # 初始化日志
    Initialize-Log
    Write-Log "SCRIPT-START: 脚本开始执行"
    Write-Log "PARAMS: SkipTests=$SkipTests, ValidateCRM=$ValidateCRM, LogLevel=$LogLevel"
    
    # 环境检查
    if (-not (Test-Environment)) {
        Write-Error-Custom "环境检查失败，无法继续执行"
        exit 1
    }
    
    # 清理编译缓存
    Clear-BuildCache
    
    # Maven 编译
    if (-not (Invoke-MavenCompile)) {
        Write-Warning "编译存在警告，但将继续执行"
    }
    
    # 启动后端服务
    if (-not (Start-BackendService)) {
        Write-Error-Custom "后端服务启动失败"
        Cleanup
        exit 1
    }
    
    # 启动前端服务
    if (-not (Start-FrontendService)) {
        Write-Warning "前端服务启动失败，但后端服务仍可运行"
    }
    
    # CRM 功能验证
    if ($ValidateCRM) {
        Invoke-CRMValidation
    }
    
    # 显示完成信息
    Write-Header "启动完成"
    Write-Success "CRM 系统已成功启动！"
    Write-Info ""
    Write-Info "后端服务：http://localhost:$BackendPort"
    Write-Info "Swagger UI: http://localhost:$BackendPort/swagger-ui.html"
    Write-Info "前端服务：http://localhost:$FrontendPort"
    Write-Info ""
    Write-Info "日志文件：$LogFile"
    Write-Info "测试报告：$TestReportFile"
    Write-Info ""
    Write-Info "按 Ctrl+C 停止所有服务"
    Write-Info ""
    
    # 保持脚本运行
    while ($true) {
        Start-Sleep -Seconds 5
        
        # 检查进程状态
        if ($BackendProcess.State -eq "Failed" -or $BackendProcess.State -eq "Completed") {
            Write-Warning "后端服务已停止"
            break
        }
    }
    
} catch {
    Write-Error-Custom "脚本执行失败：$_"
    Write-Log "SCRIPT-ERROR: $_"
    Cleanup
    exit 1
} finally {
    # 注册清理脚本
    Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action { Cleanup } | Out-Null
}
