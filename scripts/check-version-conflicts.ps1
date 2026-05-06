# 迁移脚本版本号冲突检测脚本 (PowerShell 版本)
# 用于检测数据库迁移脚本中的版本号冲突

param(
    [string]$MigrationsDir = ".\migrations"
)

# 配置
$ErrorActionPreference = "Stop"
$VersionPattern = '^V[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]{4}__.*\.sql$'

# 统计变量
$TotalFiles = 0
$ValidFiles = 0
$InvalidFiles = 0
$Conflicts = 0

# 颜色函数
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

# 打印标题
function Print-Header {
    Write-Host ""
    Write-ColorOutput "========================================" "Blue"
    Write-ColorOutput "  迁移脚本版本号冲突检测工具" "Blue"
    Write-ColorOutput "========================================" "Blue"
    Write-Host ""
    Write-Host "检测时间: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Write-Host "检测目录: $MigrationsDir"
    Write-Host ""
}

# 打印分隔线
function Print-Separator {
    Write-ColorOutput "----------------------------------------" "Blue"
}

# 检查目录是否存在
function Check-Directory {
    if (-not (Test-Path $MigrationsDir)) {
        Write-ColorOutput "错误: 迁移脚本目录不存在: $MigrationsDir" "Red"
        exit 1
    }
}

# 提取版本号
function Extract-Version {
    param([string]$Filename)
    
    if ($Filename -match '^(V[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]{4})') {
        return $matches[1]
    }
    return $null
}

# 验证版本号格式
function Validate-VersionFormat {
    param([string]$Filename)
    
    return $Filename -match $VersionPattern
}

# 扫描迁移脚本
function Scan-Migrations {
    Write-ColorOutput "正在扫描迁移脚本..." "Yellow"
    Write-Host ""
    
    $script:Files = Get-ChildItem -Path $MigrationsDir -Filter "*.sql" -Recurse | 
                    Sort-Object Name
    
    $script:TotalFiles = $Files.Count
    
    if ($TotalFiles -eq 0) {
        Write-ColorOutput "警告: 未找到任何迁移脚本" "Yellow"
        exit 0
    }
    
    Write-Host "找到 $TotalFiles 个迁移脚本"
    Write-Host ""
}

# 检测版本号格式
function Check-Format {
    Print-Separator
    Write-ColorOutput "检查版本号格式..." "Yellow"
    Write-Host ""
    
    $formatErrors = @()
    
    foreach ($file in $Files) {
        $filename = $file.Name
        
        if (Validate-VersionFormat -Filename $filename) {
            $script:ValidFiles++
            Write-ColorOutput "✓ $filename" "Green"
        } else {
            $script:InvalidFiles++
            Write-ColorOutput "✗ $filename" "Red"
            $formatErrors += $file
        }
    }
    
    Write-Host ""
    
    if ($formatErrors.Count -gt 0) {
        Write-ColorOutput "发现 $($formatErrors.Count) 个格式错误:" "Red"
        Write-Host ""
        foreach ($file in $formatErrors) {
            $filename = $file.Name
            Write-ColorOutput "  ✗ $filename" "Red"
            Write-ColorOutput "    建议: 使用格式 VYYYY.MM.DD.HHMM__description.sql" "Yellow"
        }
        Write-Host ""
    } else {
        Write-ColorOutput "所有迁移脚本格式正确" "Green"
        Write-Host ""
    }
}

# 检测版本号冲突
function Check-Conflicts {
    Print-Separator
    Write-ColorOutput "检测版本号冲突..." "Yellow"
    Write-Host ""
    
    $versionCount = @{}
    $versionFiles = @{}
    
    foreach ($file in $Files) {
        $filename = $file.Name
        
        if (Validate-VersionFormat -Filename $filename) {
            $version = Extract-Version -Filename $filename
            
            if ($version) {
                if ($versionCount.ContainsKey($version)) {
                    $versionCount[$version]++
                    $versionFiles[$version] += "|$($file.FullName)"
                } else {
                    $versionCount[$version] = 1
                    $versionFiles[$version] = $file.FullName
                }
            }
        }
    }
    
    $conflictFound = $false
    
    foreach ($version in $versionCount.Keys) {
        if ($versionCount[$version] -gt 1) {
            $script:Conflicts++
            $conflictFound = $true
            
            Write-ColorOutput "发现冲突: 版本号 $version 重复 $($versionCount[$version]) 次" "Red"
            
            $conflictFiles = $versionFiles[$version] -split '\|'
            foreach ($file in $conflictFiles) {
                Write-ColorOutput "  → $file" "Red"
            }
            
            Write-Host ""
        }
    }
    
    if (-not $conflictFound) {
        Write-ColorOutput "未发现版本号冲突" "Green"
        Write-Host ""
    }
}

# 检测版本号顺序
function Check-Order {
    Print-Separator
    Write-ColorOutput "检测版本号顺序..." "Yellow"
    Write-Host ""
    
    $prevVersion = ""
    $orderErrors = 0
    
    foreach ($file in $Files) {
        $filename = $file.Name
        
        if (Validate-VersionFormat -Filename $filename) {
            $version = Extract-Version -Filename $filename
            
            if ($version) {
                if ($prevVersion) {
                    if ($version -lt $prevVersion) {
                        $orderErrors++
                        Write-ColorOutput "✗ 版本号顺序错误:" "Red"
                        Write-Host "  前一个: $prevVersion"
                        Write-Host "  当前:   $version"
                        Write-Host ""
                    }
                }
                
                $prevVersion = $version
            }
        }
    }
    
    if ($orderErrors -eq 0) {
        Write-ColorOutput "版本号顺序正确" "Green"
        Write-Host ""
    } else {
        Write-ColorOutput "发现 $orderErrors 个顺序错误" "Red"
        Write-Host ""
    }
}

# 生成修复建议
function Generate-Suggestions {
    if ($Conflicts -gt 0) {
        Print-Separator
        Write-ColorOutput "修复建议:" "Yellow"
        Write-Host ""
        Write-Host "1. 重命名冲突的迁移脚本，使用更大的版本号"
        Write-Host "2. 使用以下命令生成新的版本号:"
        Write-ColorOutput "   `$timestamp = Get-Date -Format `"yyyy.MM.dd.HHmm`"" "Green"
        Write-ColorOutput "   Write-Output `"V`$timestamp__description.sql`"" "Green"
        Write-Host ""
        Write-Host "3. 确保版本号按时间顺序递增"
        Write-Host ""
        Write-Host "4. 提交前运行冲突检测脚本验证"
        Write-Host ""
    }
}

# 生成报告
function Generate-Report {
    Print-Separator
    Write-ColorOutput "检测报告" "Blue"
    Write-Host ""
    Write-Host "总文件数:     $TotalFiles"
    Write-ColorOutput "格式正确:     $ValidFiles" "Green"
    Write-ColorOutput "格式错误:     $InvalidFiles" "Red"
    Write-ColorOutput "版本号冲突:   $Conflicts" "Red"
    Write-Host ""
    
    if ($InvalidFiles -eq 0 -and $Conflicts -eq 0) {
        Write-ColorOutput "✓ 所有检查通过" "Green"
        exit 0
    } else {
        Write-ColorOutput "✗ 发现问题，请修复后重新检测" "Red"
        exit 1
    }
}

# 主函数
function Main {
    Print-Header
    Check-Directory
    Scan-Migrations
    Check-Format
    Check-Conflicts
    Check-Order
    Generate-Suggestions
    Generate-Report
}

# 运行主函数
Main
