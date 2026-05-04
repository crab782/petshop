$ErrorActionPreference = 'Continue'
$serviceBase = 'E:\g\petshop\src\main\java\com\petshop\service'

Write-Host 'Adding missing method implementations to all ServiceImpl files...'

$implFiles = Get-ChildItem -Path $serviceBase -Filter '*ServiceImpl.java' -Recurse
$fixedCount = 0
$errorCount = 0

foreach ($implFile in $implFiles) {
    try {
        $implContent = Get-Content $implFile.FullName -Raw -Encoding UTF8
        
        # Skip if file already has methods (not just empty class body)
        $classBodyMatch = [regex]::Match($implContent, '\{([^}]*)\}', 'SingleLine')
        if ($classBodyMatch.Success) {
            $body = $classBodyMatch.Groups[1].Value.Trim()
            if ($body.Length -gt 5) {
                # Already has some content, skip
                continue
            }
        }
        
        # Extract the interface name
        $implMatch = [regex]::Match($implContent, 'implements\s+(\w+)')
        if (-not $implMatch.Success) { continue }
        $interfaceName = $implMatch.Groups[1].Value
        
        # Find the interface file
        $interfaceFiles = Get-ChildItem -Path $serviceBase -Filter ($interfaceName + '.java') -Recurse
        if ($interfaceFiles.Count -eq 0) { continue }
        
        $interfaceContent = Get-Content $interfaceFiles[0].FullName -Raw -Encoding UTF8
        
        # Extract method signatures (multi-line aware)
        $methodPattern = '([\w<>\[\],\.\s]+?)\s+(\w+)\s*\(([^)]*)\)\s*;'
        $methodMatches = [regex]::Matches($interfaceContent, $methodPattern)
        
        if ($methodMatches.Count -eq 0) { continue }
        
        $stubMethods = ''
        foreach ($match in $methodMatches) {
            $returnType = $match.Groups[1].Value.Trim() -replace '^\s+|\s+$', '' -replace '\s+', ' '
            $methodName = $match.Groups[2].Value.Trim()
            $params = $match.Groups[3].Value.Trim()
            
            # Skip if it looks like a field declaration
            if ($returnType -match '^(public|private|protected)\s' -or $returnType -match '^class\s') { continue }
            if ($methodName -match '^(if|for|while|switch|return|new|throw)$') { continue }
            
            # Determine return value
            $returnValue = 'return null;'
            if ($returnType -match '^void\s*$') { $returnValue = '' }
            elseif ($returnType -match 'boolean') { $returnValue = 'return false;' }
            elseif ($returnType -match '\b(int|long|Integer|Long|Double|Float|Short|Byte)\b') { $returnValue = 'return 0;' }
            elseif ($returnType -match 'String') { $returnValue = 'return "";' }
            elseif ($returnType -match 'List') { $returnValue = 'return List.of();' }
            elseif ($returnType -match 'Map') { $returnValue = 'return Map.of();' }
            elseif ($returnType -match 'Set') { $returnValue = 'return Set.of();' }
            elseif ($returnType -match 'Optional') { $returnValue = 'return Optional.empty();' }
            elseif ($returnType -match '\bPage\b') { $returnValue = 'return new Page<>();' }
            elseif ($returnType -match 'Stream') { $returnValue = 'return Stream.empty();' }
            
            $stubMethods += "`n    @Override"
            $stubMethods += "`n    public $returnType $methodName($params) {"
            if ($returnValue) {
                $stubMethods += "`n        $returnValue"
            }
            $stubMethods += "`n    }`n"
        }
        
        if ($stubMethods) {
            # Replace empty class body
            $newContent = $implContent -replace '(\s*\{\s*)\s*\}', ('$1' + $stubMethods + "`n}")
            
            [System.IO.File]::WriteAllText($implFile.FullName, $newContent, (New-Object System.Text.UTF8Encoding $false))
            $fixedCount++
        }
    }
    catch {
        $errorCount++
    }
}

Write-Host ''
Write-Host "Fixed: $fixedCount files" -ForegroundColor Green
if ($errorCount -gt 0) {
    Write-Host "Errors: $errorCount" -ForegroundColor Red
}
