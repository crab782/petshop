# 终极方案：删除所有 ServiceImpl，只保留 Service 接口上的 @Service 注解
$ErrorActionPreference = "Continue"
$projectRoot = "E:\g\petshop"
$implRoot = Join-Path $projectRoot "src\main\java\com\petshop\service\impl"
$deletedCount = 0

# 获取所有在 git 仓库中已有的 ServiceImpl
$gitImpls = & git -C $projectRoot ls-files -- "src/main/java/com/petshop/service/impl/*ServiceImpl.java" 2>$null
$gitImplSet = @{}
foreach ($relPath in $gitImpls) {
    $gitImplSet[$relPath] = $true
}

# 删除所有不在 git 仓库中的 ServiceImpl
Get-ChildItem -Path $implRoot -Filter "*ServiceImpl.java" -Recurse -File | ForEach-Object {
    $relPath = $_.FullName.Substring($projectRoot.Length + 1) -replace '/', '\'
    if (-not $gitImplSet.ContainsKey($relPath)) {
        Remove-Item -Path $_.FullName -Force
        $deletedCount++
    }
}

Write-Host "Deleted $deletedCount non-git ServiceImpl files" -ForegroundColor Green
