$ErrorActionPreference = 'Continue'
$basePath = 'E:\g\petshop\src\main\java\com\petshop\service'

Write-Host 'Finding all ServiceImpl files where class name != filename...'

$implFiles = Get-ChildItem -Path $basePath -Filter '*ServiceImpl.java' -Recurse
$fixedCount = 0
$errorCount = 0

foreach ($implFile in $implFiles) {
    try {
        $content = Get-Content $implFile.FullName -Raw -Encoding UTF8
        $expectedClassName = $implFile.BaseName
        
        # Find the actual class declaration
        $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
        if (-not $classMatch.Success) { continue }
        
        $actualClassName = $classMatch.Groups[1].Value
        
        if ($actualClassName -ne $expectedClassName) {
            $content = $content -replace 'public\s+class\s+' + [regex]::Escape($actualClassName) + '\b', ('public class ' + $expectedClassName)
            [System.IO.File]::WriteAllText($implFile.FullName, $content, (New-Object System.Text.UTF8Encoding $false))
            $fixedCount++
            
            if ($fixedCount % 10 -eq 0) {
                Write-Host ('Fixed ' + $fixedCount + ' files...')
            }
        }
    }
    catch {
        $errorCount++
    }
}

Write-Host ('Total fixed: ' + $fixedCount) -ForegroundColor Green
