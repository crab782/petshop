$ErrorActionPreference = 'Continue'
$basePath = 'E:\g\petshop\src\main\java\com\petshop\service'

$implFiles = Get-ChildItem -Path $basePath -Filter '*ServiceImpl.java' -Recurse
$fixedCount = 0

foreach ($implFile in $implFiles) {
    try {
        $content = Get-Content $implFile.FullName -Raw -Encoding UTF8
        $className = $implFile.BaseName
        
        # Replace class declaration to match filename
        $newContent = $content -replace '(public\s+class\s+)\w+', ('$1' + $className)
        
        if ($newContent -ne $content) {
            [System.IO.File]::WriteAllText($implFile.FullName, $newContent, (New-Object System.Text.UTF8Encoding $false))
            $fixedCount++
        }
    }
    catch {}
}

Write-Host ('Fixed ' + $fixedCount + ' files') -ForegroundColor Green
