$ErrorActionPreference = 'Continue'
$serviceBase = 'E:\g\petshop\src\main\java\com\petshop\service'

Write-Host 'Regenerating all ServiceImpl files with correct imports...'

# First, delete all existing ServiceImpl files
$existingImpls = Get-ChildItem -Path $serviceBase -Filter '*ServiceImpl.java' -Recurse
foreach ($impl in $existingImpls) {
    Remove-Item $impl.FullName -Force
}
Write-Host ('Deleted ' + $existingImpls.Count + ' existing ServiceImpl files')

# Now find all Service interfaces
$allServiceFiles = Get-ChildItem -Path $serviceBase -Filter '*Service.java' -Recurse
$interfaceFiles = @()

foreach ($file in $allServiceFiles) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    if ($content -match 'public\s+interface\s+\w+Service') {
        $interfaceFiles += $file
    }
}

Write-Host ('Found ' + $interfaceFiles.Count + ' Service interfaces')

$generatedCount = 0
$errorCount = 0

foreach ($interfaceFile in $interfaceFiles) {
    try {
        $interfaceContent = Get-Content $interfaceFile.FullName -Raw -Encoding UTF8
        $interfaceName = $interfaceFile.BaseName
        
        # Extract interface package
        $interfacePkgMatch = [regex]::Match($interfaceContent, 'package\s+([\w.]+);')
        if (-not $interfacePkgMatch.Success) { continue }
        $interfacePkg = $interfacePkgMatch.Groups[1].Value
        
        # Determine the impl package
        # Replace ".service" with ".service.impl" in the package
        $implPkg = $interfacePkg -replace '\.service(\.|$)', '.service.impl$1'
        
        # Build impl directory path
        $implDir = $implPkg.Replace('.', '\').Replace('com\petshop\service\impl', (Join-Path $serviceBase 'impl'))
        
        # Create directory if needed
        if (-not (Test-Path $implDir)) {
            New-Item -ItemType Directory -Path $implDir -Force | Out-Null
        }
        
        $implFile = Join-Path $implDir ($interfaceName + 'Impl.java')
        
        # Skip if already exists
        if (Test-Path $implFile) { continue }
        
        # Build the file content
        $content = "package $implPkg;`n`n"
        
        # Add essential imports
        $content += "import org.springframework.stereotype.Service;`n"
        
        # Add imports from interface file (excluding service-related ones)
        $importMatches = [regex]::Matches($interfaceContent, 'import\s+([\w.<>,\s]+?);')
        foreach ($match in $importMatches) {
            $importName = $match.Groups[1].Value.Trim()
            if ($importName -ne 'org.springframework.stereotype.Service' -and 
                $importName -notmatch '\.Object;' -and 
                $importName -notlike '*.Object') {
                $content += "import $importName;`n"
            }
        }
        
        # Add the interface import
        $content += "import $interfacePkg.$interfaceName;`n"
        
        # Remove duplicate imports
        $lines = $content -split "`n"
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
        $content = ($uniqueLines -join "`n") + "`n"
        
        # Generate the class
        $content += "`n@Service`n"
        $content += "public class ${interfaceName}Impl implements $interfaceName {`n"
        $content += "}`n"
        
        # Write file without BOM
        [System.IO.File]::WriteAllText($implFile, $content, (New-Object System.Text.UTF8Encoding $false))
        $generatedCount++
        
        if ($generatedCount % 50 -eq 0) {
            Write-Host ("Generated $generatedCount files...")
        }
    }
    catch {
        $errorCount++
        Write-Host ("Error: " + $_.Exception.Message) -ForegroundColor Red
    }
}

Write-Host ''
Write-Host ("Generated: $generatedCount ServiceImpl files") -ForegroundColor Green
if ($errorCount -gt 0) {
    Write-Host ("Errors: $errorCount") -ForegroundColor Red
}
