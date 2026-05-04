# 宠物服务平台 - 生产环境健康检查脚本
# PowerShell 7 脚本

param(
    [int]$Port = 8080,
    [int]$ManagementPort = 8081,
    [string]$OutputFormat = "text",
    [switch]$Detailed,
    [switch]$Json
)

$ErrorActionPreference = "Stop"

if ($Json) {
    $OutputFormat = "json"
}

function Write-HealthResult {
    param(
        [string]$Component,
        [string]$Status,
        [string]$Details = "",
        [hashtable]$AdditionalInfo = @{}
    )
    
    if ($OutputFormat -eq "json") {
        $Result = @{
            component = $Component
            status = $Status
            timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
        }
        
        if ($Details) {
            $Result.details = $Details
        }
        
        if ($AdditionalInfo.Count -gt 0) {
            $Result.additionalInfo = $AdditionalInfo
        }
        
        Write-Output ($Result | ConvertTo-Json -Compress)
    } else {
        $StatusColor = if ($Status -eq "UP") { "Green" } elseif ($Status -eq "DOWN") { "Red" } else { "Yellow" }
        
        Write-Host "[$Status] " -ForegroundColor $StatusColor -NoNewline
        Write-Host "$Component" -ForegroundColor White
        
        if ($Details) {
            Write-Host "  详情: $Details" -ForegroundColor Gray
        }
        
        if ($AdditionalInfo.Count -gt 0 -and $Detailed) {
            foreach ($Key in $AdditionalInfo.Keys) {
                Write-Host "  $Key`: $($AdditionalInfo[$Key])" -ForegroundColor Gray
            }
        }
    }
}

function Test-HealthEndpoint {
    param(
        [string]$Url,
        [string]$Component
    )
    
    try {
        $Response = Invoke-WebRequest -Uri $Url -TimeoutSec 5 -ErrorAction Stop
        $HealthData = $Response.Content | ConvertFrom-Json
        
        $Status = $HealthData.status
        Write-HealthResult -Component $Component -Status $Status
        
        if ($Detailed -and $HealthData.components) {
            foreach ($ComponentName in $HealthData.components.PSObject.Properties.Name) {
                $ComponentStatus = $HealthData.components.$ComponentName.status
                $Details = ""
                $AdditionalInfo = @{}
                
                if ($HealthData.components.$ComponentName.details) {
                    $Details = $HealthData.components.$ComponentName.details | ConvertTo-Json -Compress
                }
                
                Write-HealthResult -Component "  $ComponentName" -Status $ComponentStatus -Details $Details -AdditionalInfo $AdditionalInfo
            }
        }
        
        return $Status -eq "UP"
    } catch {
        Write-HealthResult -Component $Component -Status "DOWN" -Details $_.Exception.Message
        return $false
    }
}

function Test-TcpPort {
    param(
        [string]$Host = "localhost",
        [int]$Port,
        [string]$Component
    )
    
    try {
        $TcpClient = New-Object System.Net.Sockets.TcpClient
        $Connect = $TcpClient.BeginConnect($Host, $Port, $null, $null)
        $Wait = $Connect.AsyncWaitHandle.WaitOne(3000)
        
        if ($Wait) {
            try {
                $TcpClient.EndConnect($Connect)
                Write-HealthResult -Component $Component -Status "UP" -Details "端口 $Port 可访问"
                $TcpClient.Close()
                return $true
            } catch {
                Write-HealthResult -Component $Component -Status "DOWN" -Details "端口 $Port 连接失败: $($_.Exception.Message)"
                return $false
            }
        } else {
            Write-HealthResult -Component $Component -Status "DOWN" -Details "端口 $Port 连接超时"
            $TcpClient.Close()
            return $false
        }
    } catch {
        Write-HealthResult -Component $Component -Status "DOWN" -Details "端口检查失败: $($_.Exception.Message)"
        return $false
    }
}

function Test-ProcessStatus {
    param(
        [string]$Component
    )
    
    $ProjectRoot = $PSScriptRoot | Split-Path -Parent
    $PidFile = Join-Path $ProjectRoot "logs\petshop.pid"
    
    if (-not (Test-Path $PidFile)) {
        Write-HealthResult -Component $Component -Status "DOWN" -Details "PID 文件不存在"
        return $false
    }
    
    $ProcessId = Get-Content $PidFile -ErrorAction SilentlyContinue
    
    if (-not $ProcessId) {
        Write-HealthResult -Component $Component -Status "DOWN" -Details "无法读取 PID 文件"
        return $false
    }
    
    $Process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue
    
    if (-not $Process) {
        Write-HealthResult -Component $Component -Status "DOWN" -Details "进程 $ProcessId 不存在"
        return $false
    }
    
    $AdditionalInfo = @{
        "PID" = $ProcessId
        "进程名" = $Process.ProcessName
        "启动时间" = $Process.StartTime
        "CPU 时间" = "$($Process.CPU) 秒"
        "内存使用" = "$([math]::Round($Process.WorkingSet64 / 1MB, 2)) MB"
    }
    
    Write-HealthResult -Component $Component -Status "UP" -AdditionalInfo $AdditionalInfo
    return $true
}

if ($OutputFormat -eq "text") {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "宠物服务平台 - 健康检查" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
}

$AllHealthy = $true

$ProcessHealthy = Test-ProcessStatus -Component "应用进程"
if (-not $ProcessHealthy) { $AllHealthy = $false }

if ($OutputFormat -eq "text") {
    Write-Host ""
}

$PortHealthy = Test-TcpPort -Port $Port -Component "应用端口 ($Port)"
if (-not $PortHealthy) { $AllHealthy = $false }

if ($OutputFormat -eq "text") {
    Write-Host ""
}

$ManagementPortHealthy = Test-TcpPort -Port $ManagementPort -Component "管理端口 ($ManagementPort)"
if (-not $ManagementPortHealthy) { $AllHealthy = $false }

if ($OutputFormat -eq "text") {
    Write-Host ""
}

$HealthUrl = "http://localhost:$ManagementPort/actuator/health"
$HealthEndpointHealthy = Test-HealthEndpoint -Url $HealthUrl -Component "健康检查端点"
if (-not $HealthEndpointHealthy) { $AllHealthy = $false }

if ($OutputFormat -eq "text") {
    Write-Host ""
}

try {
    $PrometheusUrl = "http://localhost:$ManagementPort/actuator/prometheus"
    $PrometheusResponse = Invoke-WebRequest -Uri $PrometheusUrl -TimeoutSec 5 -ErrorAction Stop
    Write-HealthResult -Component "Prometheus 指标" -Status "UP" -Details "指标端点可访问"
} catch {
    Write-HealthResult -Component "Prometheus 指标" -Status "DOWN" -Details "指标端点不可访问: $($_.Exception.Message)"
    $AllHealthy = $false
}

if ($OutputFormat -eq "text") {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor $(if ($AllHealthy) { "Green" } else { "Red" })
    
    if ($AllHealthy) {
        Write-Host "总体状态: 健康 ✓" -ForegroundColor Green
    } else {
        Write-Host "总体状态: 不健康 ✗" -ForegroundColor Red
    }
    
    Write-Host "========================================" -ForegroundColor $(if ($AllHealthy) { "Green" } else { "Red" })
    Write-Host ""
}

if ($AllHealthy) {
    exit 0
} else {
    exit 1
}
