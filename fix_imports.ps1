$ErrorActionPreference = 'Continue'
$serviceBase = 'E:\g\petshop\src\main\java\com\petshop\service'

Write-Host 'Fixing imports in all generated ServiceImpl files...'

$implFiles = Get-ChildItem -Path $serviceBase -Filter '*ServiceImpl.java' -Recurse
$fixedCount = 0

foreach ($implFile in $implFiles) {
    try {
        $content = Get-Content $implFile.FullName -Raw -Encoding UTF8
        $originalContent = $content
        
        # Extract the interface name from the implements clause
        $implMatch = [regex]::Match($content, 'implements\s+(\w+)')
        if (-not $implMatch.Success) { continue }
        $interfaceName = $implMatch.Groups[1].Value
        
        # Find the actual interface file
        $interfaceFile = $null
        $searchFiles = Get-ChildItem -Path $serviceBase -Filter ($interfaceName + '.java') -Recurse
        if ($searchFiles.Count -gt 0) {
            $interfaceFile = $searchFiles[0]
        }
        
        if ($null -eq $interfaceFile) { continue }
        
        # Get the correct package from the interface file
        $interfaceContent = Get-Content $interfaceFile.FullName -Raw -Encoding UTF8
        $pkgMatch = [regex]::Match($interfaceContent, 'package\s+([\w.]+);')
        if (-not $pkgMatch.Success) { continue }
        $correctPkg = $pkgMatch.Groups[1].Value
        $correctImport = 'import ' + $correctPkg + '.' + $interfaceName + ';'
        
        # Remove all existing imports of the interface
        $content = $content -replace '(?m)^import\s+com\.petshop\.service\.[^.]*\.' + $interfaceName + '\s*;', ''
        $content = $content -replace '(?m)^import\s+' + [regex]::Escape($correctPkg) + '\.' + $interfaceName + '\s*;', ''
        
        # Add the correct import after the package line
        $content = $content -replace '(package\s+' + [regex]::Escape($implFile.DirectoryName.Replace($serviceBase, 'com.petshop.service').Replace('\', '.').TrimStart('.')) + ';\s*\n)', ('$1' + $correctImport + "`n")
        
        # If the package replacement didn't work, try a simpler approach
        if ($content -eq $originalContent) {
            # Just add the import at the top after the first package line
            $lines = $content -split "`n"
            $newLines = @()
            $foundPackage = $false
            $added = $false
            foreach ($line in $lines) {
                $newLines += $line
                if (-not $added -and $line.Trim().StartsWith('package ')) {
                    $foundPackage = $true
                }
                elseif ($foundPackage -and -not $added -and ($line.Trim().StartsWith('import ') -or $line.Trim().StartsWith('@'))) {
                    $newLines += $correctImport
                    $added = $true
                }
            }
            if (-not $added) {
                $newLines += $correctImport
            }
            $content = $newLines -join "`n"
        }
        
        if ($content -ne $originalContent) {
            [System.IO.File]::WriteAllText($implFile.FullName, $content, (New-Object System.Text.UTF8Encoding $false))
            $fixedCount++
        }
    }
    catch {}
}

Write-Host ('Fixed ' + $fixedCount + ' files') -ForegroundColor Green
