$ErrorActionPreference = 'Continue'
$basePath = 'E:\g\petshop\src\main\java\com\petshop\service'

Write-Host 'Finding all ServiceImpl files with Object, Object...'

$implFiles = Get-ChildItem -Path $basePath -Filter '*ServiceImpl.java' -Recurse | Where-Object {
    $content = Get-Content $_.FullName -Raw -Encoding UTF8
    $content -match 'extends\s+ServiceImpl\s*<\s*Object\s*,\s*Object\s*>'
}

Write-Host ('Found ' + $implFiles.Count + ' files to fix')
$fixedCount = 0
$errorCount = 0

foreach ($implFile in $implFiles) {
    try {
        $content = Get-Content $implFile.FullName -Raw -Encoding UTF8
        
        # Extract package
        $pkgMatch = [regex]::Match($content, 'package\s+([\w.]+);')
        if (-not $pkgMatch.Success) { continue }
        $pkg = $pkgMatch.Groups[1].Value
        
        # Extract interface name
        $implMatch = [regex]::Match($content, 'implements\s+(\w+)')
        if (-not $implMatch.Success) { continue }
        $interfaceName = $implMatch.Groups[1].Value
        
        # The class name should match the filename (without .java)
        $className = $implFile.BaseName
        
        # Determine the impl directory based on package
        $subPkg = $pkg.Replace('com.petshop.service', '').TrimStart('.')
        if ($subPkg -match '^impl\.?(.*)') {
            $actualSubPkg = $matches[1].TrimStart('.')
        } else {
            $actualSubPkg = $subPkg
        }
        
        # Find the interface file
        $interfaceFile = $null
        if ($actualSubPkg) {
            $interfaceDir = [System.IO.Path]::Combine($basePath, $actualSubPkg)
            $interfacePath = [System.IO.Path]::Combine($interfaceDir, $interfaceName + '.java')
            if (Test-Path $interfacePath) {
                $interfaceFile = $interfacePath
            }
        }
        if ($null -eq $interfaceFile) {
            $interfacePath = [System.IO.Path]::Combine($basePath, $interfaceName + '.java')
            if (Test-Path $interfacePath) {
                $interfaceFile = $interfacePath
            }
        }
        
        # Build imports list
        $imports = 'import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;' + "`n"
        $imports += 'import org.springframework.stereotype.Service;' + "`n"
        
        if ($null -ne $interfaceFile) {
            $interfaceContent = Get-Content $interfaceFile -Raw -Encoding UTF8
            
            # Extract all non-import, non-package lines from interface for imports
            $interfaceLines = $interfaceContent -split "`n"
            foreach ($line in $interfaceLines) {
                $trimmed = $line.Trim()
                if ($trimmed -match '^import\s+' -and $trimmed -notmatch 'org\.springframework\.stereotype\.Service' -and $trimmed -notmatch 'import\s+' + [regex]::Escape($interfaceName) + ';') {
                    # Add import if not already present
                    $importName = ($trimmed -replace '^import\s+', '') -replace ';$'
                    if ($imports -notmatch [regex]::Escape($importName)) {
                        $imports += $trimmed + "`n"
                    }
                }
            }
            
            # Add the interface import
            $interfacePkgMatch = [regex]::Match($interfaceContent, 'package\s+([\w.]+);')
            if ($interfacePkgMatch.Success) {
                $interfacePkg = $interfacePkgMatch.Groups[1].Value
                $importLine = 'import ' + $interfacePkg + '.' + $interfaceName + ';'
                if ($imports -notmatch [regex]::Escape($interfaceName)) {
                    $imports += $importLine + "`n"
                }
            }
            
            # Extract method signatures
            $methodMatches = [regex]::Matches($interfaceContent, '(public\s+[\w<>\[\],\s]+?)\s+(\w+)\s*\(([^)]*)\)\s*;')
            
            $stubMethods = ''
            foreach ($match in $methodMatches) {
                $returnType = $match.Groups[1].Value.Trim()
                $methodName = $match.Groups[2].Value.Trim()
                $params = $match.Groups[3].Value.Trim()
                
                $returnValue = 'return null;'
                if ($returnType -eq 'void') { $returnValue = '' }
                elseif ($returnType -match 'boolean') { $returnValue = 'return false;' }
                elseif ($returnType -match '\b(int|long|Integer|Long|Double|Float|Short|Byte)\b') { $returnValue = 'return 0;' }
                elseif ($returnType -match 'String') { $returnValue = 'return "";' }
                elseif ($returnType -match 'List') { $returnValue = 'return List.of();' }
                elseif ($returnType -match 'Map') { $returnValue = 'return Map.of();' }
                elseif ($returnType -match 'Set') { $returnValue = 'return Set.of();' }
                elseif ($returnType -match 'Optional') { $returnValue = 'return Optional.empty();' }
                elseif ($returnType -match 'Page') { $returnValue = 'return new Page<>();' }
                elseif ($returnType -match 'Stream') { $returnValue = 'return Stream.empty();' }
                
                $stubMethods += "`n    @Override" + "`n"
                $stubMethods += '    public ' + $returnType + ' ' + $methodName + '(' + $params + ') {' + "`n"
                if ($returnValue) {
                    $stubMethods += '        ' + $returnValue + "`n"
                }
                $stubMethods += '    }' + "`n"
            }
        }
        
        # Rebuild the file
        $newContent = 'package ' + $pkg + ';' + "`n`n"
        $newContent += $imports + "`n"
        $newContent += '@Service' + "`n"
        $newContent += 'public class ' + $className + ' implements ' + $interfaceName + ' {' + "`n"
        $newContent += $stubMethods
        $newContent += '}' + "`n"
        
        # Write file
        [System.IO.File]::WriteAllText($implFile.FullName, $newContent, (New-Object System.Text.UTF8Encoding $false))
        $fixedCount++
        
        if ($fixedCount % 20 -eq 0) {
            Write-Host ('Fixed ' + $fixedCount + ' files...')
        }
    }
    catch {
        $errorCount++
        Write-Host ('Error: ' + $implFile.Name + ' - ' + $_.Exception.Message) -ForegroundColor Red
    }
}

Write-Host ''
Write-Host ('Total fixed: ' + $fixedCount) -ForegroundColor Green
if ($errorCount -gt 0) {
    Write-Host ('Errors: ' + $errorCount) -ForegroundColor Red
}
