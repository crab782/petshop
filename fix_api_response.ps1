# 修复所有 Controller 文件中的 ApiResponse.success 调用

$files = Get-ChildItem -Path "src\main\java\com\petshop\controller" -Recurse -Filter "*.java"

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    
    # 修复 ApiResponse.success(data, "message") -> ApiResponse.success("message", data)
    $content = $content -replace 'ApiResponse\.success\(([^,]+),\s*"([^"]+)"\)', 'ApiResponse.success("$2", $1)'
    
    # 保存文件
    Set-Content -Path $file.FullName -Value $content -NoNewline
}

Write-Host "修复完成！"
