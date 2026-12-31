# sync.ps1 —— 定时同步 origin / origin2 到 github 324:main
# 用法: .\sync.ps1 [间隔秒数]    默认 180 秒

param(
    [int]$IntervalSeconds = 60
)

# 切换到脚本所在目录（项目根目录）
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -Path $ScriptDir

Write-Host "项目目录: $(Get-Location)"
Write-Host "同步间隔: $IntervalSeconds 秒"
Write-Host "按 Ctrl+C 停止"
Write-Host ""

while ($true) {
    Write-Host "==== $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') 开始同步 ===="

    Write-Host " ---- origin ---- "
    git fetch origin
    if ($LASTEXITCODE -eq 0) {
        git merge --no-edit origin
        if ($LASTEXITCODE -eq 0) {
            git push -u github main
        } else {
            Write-Host "[WARN] origin 合并失败（可能冲突），跳过 push"
            git merge --abort 2>$null
        }
    } else {
        Write-Host "[WARN] origin fetch 失败"
    }
    
    Write-Host ""
    Start-Sleep -Seconds $IntervalSeconds
    Write-Host "==== $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') 开始同步 ===="

    Write-Host " ---- origin2 ---- "
    git fetch origin2
    if ($LASTEXITCODE -eq 0) {
        git merge --no-edit origin2
        if ($LASTEXITCODE -eq 0) {
            git push -u github main
        } else {
            Write-Host "[WARN] origin2 合并失败（可能冲突），跳过 push"
            git merge --abort 2>$null
        }
    } else {
        Write-Host "[WARN] origin2 fetch 失败"
    }
    
    Write-Host ""
    Start-Sleep -Seconds $IntervalSeconds
    Write-Host "==== $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') 开始同步 ===="
    
    Write-Host " ---- origin3 ---- "
    git fetch origin3
    if ($LASTEXITCODE -eq 0) {
        git merge --no-edit origin3
        if ($LASTEXITCODE -eq 0) {
            git push -u github main
        } else {
            Write-Host "[WARN] origin3 合并失败（可能冲突），跳过 push"
            git merge --abort 2>$null
        }
    } else {
        Write-Host "[WARN] origin3 fetch 失败"
    }
    
    Write-Host ""
    Start-Sleep -Seconds $IntervalSeconds
    Write-Host "==== $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') 开始同步 ===="
    
    Write-Host " ---- origin4 ---- "
    git fetch origin4
    if ($LASTEXITCODE -eq 0) {
        git merge --no-edit origin4
        if ($LASTEXITCODE -eq 0) {
            git push -u github main
        } else {
            Write-Host "[WARN] origin4 合并失败（可能冲突），跳过 push"
            git merge --abort 2>$null
        }
    } else {
        Write-Host "[WARN] origin4 fetch 失败"
    }
    
    Write-Host ""
    Start-Sleep -Seconds $IntervalSeconds
    Write-Host "==== $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') 开始同步 ===="
    
    Write-Host " ---- origin5 ---- "
    git fetch origin5
    if ($LASTEXITCODE -eq 0) {
        git merge --no-edit origin5
        if ($LASTEXITCODE -eq 0) {
            git push -u github main
        } else {
            Write-Host "[WARN] origin5 合并失败（可能冲突），跳过 push"
            git merge --abort 2>$null
        }
    } else {
        Write-Host "[WARN] origin5 fetch 失败"
    }

    Write-Host "==== 本次结束，$IntervalSeconds 秒后重试 ===="
    Write-Host ""
    Start-Sleep -Seconds $IntervalSeconds
}