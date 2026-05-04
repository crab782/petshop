$ErrorActionPreference = 'Continue'
$basePath = 'E:\g\petshop\src\main\java\com\petshop\service'

Write-Host 'Scanning Service interfaces...'

$allServiceFiles = Get-ChildItem -Path $basePath -Filter '*Service.java' -Recurse
$interfaceFiles = @()

foreach ($file in $allServiceFiles) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    # Check if it's an interface (has "public interface" declaration)
    if ($content -match 'public\s+interface\s+\w+Service') {
        $interfaceFiles += $file
    }
}

Write-Host ('Found ' + $interfaceFiles.Count + ' Service interfaces')

$generatedCount = 0
$errorCount = 0

foreach ($serviceFile in $interfaceFiles) {
    try {
        $content = Get-Content $serviceFile.FullName -Raw -Encoding UTF8
        $serviceName = $serviceFile.BaseName
        
        # Extract package
        $pkgMatch = [regex]::Match($content, 'package\s+([\w.]+);')
        if (-not $pkgMatch.Success) { continue }
        $pkg = $pkgMatch.Groups[1].Value
        
        # Extract sub-package for impl directory
        $serviceBasePkg = 'com.petshop.service'
        $subPkg = $pkg.Replace($serviceBasePkg, '').TrimStart('.')
        
        # Determine impl package
        $implPkg = if ($subPkg) {
            $serviceBasePkg + '.impl.' + $subPkg
        } else {
            $serviceBasePkg + '.impl'
        }
        
        # Build impl file path
        if ($subPkg) {
            $implDir = [System.IO.Path]::Combine($basePath, 'impl', $subPkg.Replace('.', '\'))
        } else {
            $implDir = [System.IO.Path]::Combine($basePath, 'impl')
        }
        
        $implFile = [System.IO.Path]::Combine($implDir, $serviceName + 'Impl.java')
        
        # Skip if already exists
        if (Test-Path $implFile) {
            continue
        }
        
        # Create directory if needed
        if (-not (Test-Path $implDir)) {
            New-Item -ItemType Directory -Path $implDir -Force | Out-Null
        }
        
        # Extract all imports from the interface file
        $importMatches = [regex]::Matches($content, 'import\s+([\w.*]+);')
        $imports = @()
        foreach ($match in $importMatches) {
            $imports += $match.Groups[1].Value
        }
        
        # Build impl content
        $implContent = 'package ' + $implPkg + ';' + "`n`n"
        
        # Add MyBatis-Plus ServiceImpl import
        $implContent += 'import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;' + "`n"
        $implContent += 'import org.springframework.stereotype.Service;' + "`n"
        
        # Add original imports (excluding Service annotation and Object imports)
        foreach ($imp in $imports) {
            if ($imp -ne 'org.springframework.stereotype.Service' -and $imp -notlike '*.Object') {
                $implContent += 'import ' + $imp + ';' + "`n"
            }
        }
        
        # Add service interface import
        $implContent += 'import ' + $pkg + '.' + $serviceName + ';' + "`n"
        
        # Generate class
        $implContent += "`n" + '@Service' + "`n"
        $implContent += 'public class ' + $serviceName + 'Impl extends ServiceImpl<Object, Object> implements ' + $serviceName + ' {' + "`n"
        $implContent += '}' + "`n"
        
        # Remove duplicate lines
        $lines = $implContent -split "`n"
        $uniqueLines = @()
        $seen = @{}
        foreach ($line in $lines) {
            $trimmed = $line.Trim()
            if ($trimmed.StartsWith('import ') -or $trimmed.StartsWith('package ')) {
                if (-not $seen.ContainsKey($trimmed)) {
                    $uniqueLines += $line
                    $seen[$trimmed] = $true
                }
            } else {
                $uniqueLines += $line
            }
        }
        $implContent = ($uniqueLines -join "`n") + "`n"
        
        # Write file without BOM
        [System.IO.File]::WriteAllText($implFile, $implContent, (New-Object System.Text.UTF8Encoding $false))
        $generatedCount++
        
        if ($generatedCount % 10 -eq 0) {
            Write-Host ('Generated ' + $generatedCount + ' files...')
        }
    }
    catch {
        $errorCount++
        Write-Host ('Error: ' + $serviceFile.Name + ' - ' + $_.Exception.Message) -ForegroundColor Red
    }
}

Write-Host ''
Write-Host ('Total generated: ' + $generatedCount) -ForegroundColor Green
if ($errorCount -gt 0) {
    Write-Host ('Errors: ' + $errorCount) -ForegroundColor Red
}
