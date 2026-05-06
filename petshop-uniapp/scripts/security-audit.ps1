# 安全审计脚本 (PowerShell 版本)
# 用于执行代码安全扫描、依赖漏洞扫描和安全报告生成

param(
    [switch]$InstallTools,
    [switch]$SkipNpmAudit,
    [switch]$SkipCodeScan,
    [string]$OutputDir = ".\reports\security"
)

# 颜色定义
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

# 检查是否在项目根目录
function Test-ProjectRoot {
    if (!(Test-Path "package.json")) {
        Write-Error-Custom "请在项目根目录执行此脚本"
        exit 1
    }
}

# 检查 Node.js 和 npm
function Test-Prerequisites {
    Write-Info "检查环境依赖..."
    
    try {
        $nodeVersion = node --version
        Write-Success "Node.js 版本：$nodeVersion"
    } catch {
        Write-Error-Custom "Node.js 未安装"
        exit 1
    }
    
    try {
        $npmVersion = npm --version
        Write-Success "npm 版本：$npmVersion"
    } catch {
        Write-Error-Custom "npm 未安装"
        exit 1
    }
}

# 安装必要的工具
function Install-SecurityTools {
    Write-Info "安装安全审计工具..."
    
    # 安装 npm-audit-fix
    if (!(npm list -g npm-audit-fix)) {
        Write-Info "安装 npm-audit-fix..."
        npm install -g npm-audit-fix
    }
    
    # 安装 Snyk
    if (!(Get-Command snyk -ErrorAction SilentlyContinue)) {
        Write-Info "安装 Snyk..."
        npm install -g snyk
    }
    
    # 安装 lighthouse
    if (!(npm list -g lighthouse)) {
        Write-Info "安装 Lighthouse..."
        npm install -g lighthouse
    }
    
    # 安装 license-checker
    if (!(npm list -g license-checker)) {
        Write-Info "安装 license-checker..."
        npm install -g license-checker
    }
    
    Write-Success "工具安装完成"
}

# 依赖漏洞扫描 (npm audit)
function Invoke-NpmAudit {
    Write-Info "执行 npm 依赖漏洞扫描..."
    
    if (!(Test-Path $OutputDir)) {
        New-Item -ItemType Directory -Path $OutputDir | Out-Null
    }
    
    # 运行 npm audit
    try {
        $auditResult = npm audit --audit-level=moderate 2>&1
        $auditResult | Out-File -FilePath "$OutputDir\npm-audit-report.txt" -Encoding UTF8
        Write-Success "npm audit 完成"
    } catch {
        Write-Warning "npm audit 发现漏洞，请查看报告"
        $_.Exception.Message | Out-File -FilePath "$OutputDir\npm-audit-report.txt" -Encoding UTF8
    }
    
    # 生成 JSON 报告
    try {
        $jsonResult = npm audit --json 2>&1
        $jsonResult | Out-File -FilePath "$OutputDir\npm-audit.json" -Encoding UTF8
        
        # 解析 JSON 并统计漏洞
        $jsonContent = Get-Content "$OutputDir\npm-audit.json" -Raw | ConvertFrom-Json
        
        if ($jsonContent.metadata) {
            $highVulns = $jsonContent.metadata.vulnerabilities.high
            $criticalVulns = $jsonContent.metadata.vulnerabilities.critical
            
            Write-Info "发现高危漏洞：$highVulns, 严重漏洞：$criticalVulns"
            
            if ($criticalVulns -gt 0) {
                Write-Error-Custom "发现严重漏洞，请立即修复!"
            }
        }
    } catch {
        Write-Warning "无法解析 npm audit JSON 结果"
    }
}

# 使用 Snyk 进行深度扫描
function Invoke-SnykScan {
    Write-Info "使用 Snyk 进行安全扫描..."
    
    if (Get-Command snyk -ErrorAction SilentlyContinue) {
        # 检查是否已认证
        if ([string]::IsNullOrEmpty($env:SNYK_TOKEN)) {
            Write-Warning "未设置 SNYK_TOKEN，跳过 Snyk 扫描"
            return
        }
        
        # 运行 Snyk 测试
        try {
            snyk test | Out-File -FilePath "$OutputDir\snyk-test-report.txt" -Encoding UTF8
            Write-Success "Snyk 测试完成"
        } catch {
            Write-Warning "Snyk 发现问题，请查看报告"
        }
        
        # 运行 Snyk 监控
        try {
            snyk monitor --json | Out-File -FilePath "$OutputDir\snyk-monitor.json" -Encoding UTF8
        } catch {
            Write-Warning "Snyk monitor 失败"
        }
    } else {
        Write-Warning "Snyk 未安装，跳过扫描"
    }
}

# 代码安全扫描
function Invoke-CodeSecurityScan {
    Write-Info "执行代码安全扫描..."
    
    $reportContent = @"
=====================================
代码安全扫描报告
=====================================
扫描时间：$(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
扫描工具：PowerShell 脚本
=====================================

"@

    # 扫描敏感信息
    Write-Info "扫描敏感信息泄露..."
    
    $sensitivePatterns = @(
        "password\s*=\s*['`"][^'`""]+['`"]",
        "secret\s*=\s*['`"][^'`""]+['`"]",
        "api_key\s*=\s*['`"][^'`""]+['`"]",
        "apikey\s*=\s*['`"][^'`""]+['`"]",
        "token\s*=\s*['`"][^'`""]+['`"]",
        "private_key\s*=\s*['`"][^'`""]+['`"]",
        "AWS_SECRET",
        "PRIVATE_KEY"
    )
    
    $foundSensitive = $false
    
    foreach ($pattern in $sensitivePatterns) {
        $results = Get-ChildItem -Recurse -Include *.ts,*.js,*.vue -Exclude node_modules,.git | 
                   Select-String -Pattern $pattern -CaseSensitive:$false | 
                   Select-Object -First 5
        
        if ($results) {
            Write-Warning "发现可能的敏感信息：$pattern"
            $results | ForEach-Object {
                $reportContent += "$($_.Path):$($_.LineNumber) - $($_.Line)`n"
            }
            $foundSensitive = $true
        }
    }
    
    if (!$foundSensitive) {
        Write-Success "未发现明显的敏感信息泄露"
        $reportContent += "`n[敏感信息检查] ✅ 通过`n"
    }
    
    # 扫描 SQL 注入风险
    Write-Info "扫描 SQL 注入风险..."
    
    $sqlResults = Get-ChildItem -Recurse -Include *.ts,*.js -Exclude node_modules,.git | 
                  Select-String -Pattern "execute\s*\(" -CaseSensitive:$false | 
                  Select-Object -First 10
    
    if ($sqlResults) {
        Write-Warning "发现可能的 SQL 执行语句，请检查是否存在注入风险"
        $reportContent += "`n[SQL 注入风险] ⚠️ 发现潜在风险`n"
    } else {
        Write-Success "未发现明显的 SQL 注入风险"
        $reportContent += "`n[SQL 注入风险] ✅ 通过`n"
    }
    
    # 扫描 XSS 风险
    Write-Info "扫描 XSS 风险..."
    
    $xssPatterns = @(
        "innerHTML\s*=",
        "v-html\s*=",
        "dangerouslySetInnerHTML",
        "eval\s*\(",
        "Function\s*\("
    )
    
    $foundXSS = $false
    
    foreach ($pattern in $xssPatterns) {
        $results = Get-ChildItem -Recurse -Include *.ts,*.js,*.vue -Exclude node_modules,.git | 
                   Select-String -Pattern $pattern -CaseSensitive:$false | 
                   Select-Object -First 5
        
        if ($results) {
            Write-Warning "发现可能的 XSS 风险：$pattern"
            $foundXSS = $true
        }
    }
    
    if (!$foundXSS) {
        Write-Success "未发现明显的 XSS 风险"
        $reportContent += "`n[XSS 风险] ✅ 通过`n"
    } else {
        $reportContent += "`n[XSS 风险] ⚠️ 发现潜在风险`n"
    }
    
    # 扫描硬编码 URL
    Write-Info "扫描硬编码 URL..."
    
    $httpResults = Get-ChildItem -Recurse -Include *.ts,*.js -Exclude node_modules,.git | 
                   Select-String -Pattern "http://[^\s]*" -CaseSensitive:$false | 
                   Select-String -NotPattern "localhost|127\.0\.0\.1" | 
                   Select-Object -First 10
    
    if ($httpResults) {
        Write-Warning "发现硬编码的 HTTP URL，请检查是否应使用 HTTPS"
        $reportContent += "`n[硬编码 URL] ⚠️ 发现 HTTP URL`n"
    } else {
        Write-Success "未发现硬编码的 HTTP URL"
        $reportContent += "`n[硬编码 URL] ✅ 通过`n"
    }
    
    # 扫描 console.log
    Write-Info "扫描 console.log 语句..."
    
    $consoleCount = (Get-ChildItem -Recurse -Include *.ts,*.js -Exclude node_modules,.git | 
                     Select-String -Pattern "console\.log" -CaseSensitive:$false).Count
    
    if ($consoleCount -gt 0) {
        Write-Warning "发现 $consoleCount 个 console.log 语句，生产环境应该移除"
        $reportContent += "`n[console.log] ⚠️ 发现 $consoleCount 个语句`n"
    } else {
        Write-Success "未发现 console.log 语句"
        $reportContent += "`n[console.log] ✅ 通过`n"
    }
    
    # 保存报告
    $reportContent | Out-File -FilePath "$OutputDir\code-security-report.txt" -Encoding UTF8
    Write-Success "代码安全报告已保存"
}

# 依赖许可证检查
function Test-Licenses {
    Write-Info "检查依赖许可证..."
    
    if (Get-Command license-checker -ErrorAction SilentlyContinue) {
        try {
            license-checker --summary | Out-File -FilePath "$OutputDir\license-report.txt" -Encoding UTF8
            Write-Success "许可证检查完成"
        } catch {
            Write-Warning "许可证检查失败"
        }
    } else {
        Write-Warning "license-checker 未安装，跳过许可证检查"
        Write-Info "安装命令：npm install -g license-checker"
    }
}

# 生成安全审计报告
function New-SecurityReport {
    Write-Info "生成安全审计报告..."
    
    $reportDate = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    
    $report = @"
# 安全审计报告

**项目名称**: 宠物服务平台 (Petshop)  
**扫描时间**: $reportDate  
**扫描工具**: npm audit, Snyk, PowerShell 脚本

## 执行摘要

### 漏洞统计

"@

    # 添加 npm audit 结果
    if (Test-Path "$OutputDir\npm-audit.json") {
        try {
            $jsonContent = Get-Content "$OutputDir\npm-audit.json" -Raw | ConvertFrom-Json
            if ($jsonContent.metadata) {
                $report += @"

#### npm audit 结果

- 高危漏洞：$($jsonContent.metadata.vulnerabilities.high)
- 严重漏洞：$($jsonContent.metadata.vulnerabilities.critical)
- 中危漏洞：$($jsonContent.metadata.vulnerabilities.moderate)
- 低危漏洞：$($jsonContent.metadata.vulnerabilities.low)

"@
            }
        } catch {
            $report += "`n#### npm audit 结果\n\n无法解析 JSON 报告\n"
        }
    }
    
    $report += @"

### 代码安全扫描

详细结果请查看：[代码安全报告](./code-security-report.txt)

## 详细报告

- [npm audit 报告](./npm-audit-report.txt)
- [npm audit JSON](./npm-audit.json)
- [Snyk 测试报告](./snyk-test-report.txt)
- [代码安全报告](./code-security-report.txt)
- [许可证报告](./license-report.txt)

## 建议

1. 定期更新依赖包
2. 修复所有高危和严重漏洞
3. 移除生产环境中的 console.log
4. 使用环境变量管理敏感信息
5. 实施代码审查流程

## 下一步

1. 修复所有严重和高危漏洞
2. 审查代码扫描发现的问题
3. 更新过时的依赖包
4. 配置自动化安全扫描

"@

    $report | Out-File -FilePath "$OutputDir\security-audit-summary.md" -Encoding UTF8
    Write-Success "安全审计报告已生成：$OutputDir\security-audit-summary.md"
}

# 主函数
function Main {
    Write-Host "=====================================" -ForegroundColor Cyan
    Write-Host "     安全审计工具" -ForegroundColor Cyan
    Write-Host "=====================================" -ForegroundColor Cyan
    Write-Host ""
    
    # 检查项目根目录
    Test-ProjectRoot
    
    # 检查环境
    Test-Prerequisites
    
    # 安装工具 (如果需要)
    if ($InstallTools) {
        Install-SecurityTools
    }
    
    # 执行安全扫描
    Write-Info "开始安全审计..."
    
    # 1. npm audit
    if (!$SkipNpmAudit) {
        Invoke-NpmAudit
    } else {
        Write-Info "跳过 npm audit"
    }
    
    # 2. Snyk 扫描
    Invoke-SnykScan
    
    # 3. 代码安全扫描
    if (!$SkipCodeScan) {
        Invoke-CodeSecurityScan
    } else {
        Write-Info "跳过代码安全扫描"
    }
    
    # 4. 许可证检查
    Test-Licenses
    
    # 5. 生成报告
    New-SecurityReport
    
    Write-Host ""
    Write-Host "=====================================" -ForegroundColor Green
    Write-Success "安全审计完成!"
    Write-Host "=====================================" -ForegroundColor Green
    Write-Host ""
    Write-Info "报告位置：$OutputDir"
    Write-Info "查看摘要报告：Get-Content $OutputDir\security-audit-summary.md"
}

# 执行主函数
Main
