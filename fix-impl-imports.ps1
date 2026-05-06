# 批量修复所有 ServiceImpl 的 import 问题
$ErrorActionPreference = "Continue"
$implRoot = "E:\g\petshop\src\main\java\com\petshop\service\impl"
$fixedCount = 0

Get-ChildItem -Path $implRoot -Filter "*.java" -Recurse -File | ForEach-Object {
    $f = $_
    $content = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    
    # 提取包名
    $pkgMatch = [regex]::Match($content, 'package\s+([\w.]+);')
    if (-not $pkgMatch.Success) { return }
    $pkg = $pkgMatch.Groups[1].Value
    
    # 提取实现的接口名
    $implMatch = [regex]::Match($content, 'implements\s+(\w+)')
    if (-not $implMatch.Success) { return }
    $interfaceName = $implMatch.Groups[1].Value
    
    # 接口所在的包（将 .impl. 替换为 .）
    $interfacePkg = $pkg -replace '\.impl', ''
    
    # 添加通配符 import 来捕获同包下的所有类型
    $wildcardImport = "import $interfacePkg.*;"
    
    # 检查是否已经存在
    if ($content -notmatch [regex]::Escape($wildcardImport)) {
        # 在 Service import 之前添加通配符 import
        $newContent = $content -replace "(import $interfacePkg\.$interfaceName;)", "$wildcardImport`n`$1"
        
        if ($newContent -ne $content) {
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($f.FullName, $newContent, $utf8NoBom)
            $fixedCount++
        }
    }
}

Write-Host "Fixed $fixedCount files" -ForegroundColor Green
