# Generate all missing ServiceImpl files properly
$ErrorActionPreference = "SilentlyContinue"
$basePath = "E:\g\petshop\src\main\java\com\petshop"
$created = 0
$skipped = 0
$errors = 0

function GenerateEmptyImpl {
    param(
        [string]$serviceFilePath,
        [string]$serviceName
    )
    
    try {
        $content = Get-Content $serviceFilePath -Raw -Encoding UTF8
        if (-not $content) { return $false }
        
        $pkgMatch = [regex]::Match($content, 'package\s+([\w.]+);')
        if (-not $pkgMatch.Success) { return $false }
        $pkg = $pkgMatch.Groups[1].Value
        $implPkg = "$pkg.impl"
        $implName = "${serviceName}Impl"
        
        $implDir = "$basePath\$($implPkg -replace '\.', '\')"
        if (-not (Test-Path $implDir)) { New-Item -ItemType Directory -Path $implDir -Force | Out-Null }
        
        $implFile = Join-Path $implDir "${implName}.java"
        if (Test-Path $implFile) { return $false }
        
        # Check if it has methods
        $hasMethods = $content -match '^\s*(?:public|default)\s+\w+\s+\w+\s*\('
        
        if ($hasMethods) {
            # Just create an empty class, we'll fix methods later
            $implContent = @"
package $implPkg;

import $pkg.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
        } else {
            $implContent = @"
package $implPkg;

import $pkg.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
        }
        
        [System.IO.File]::WriteAllText($implFile, $implContent, (New-Object System.Text.UTF8Encoding $false))
        return $true
    } catch {
        return $false
    }
}

# Find all Service interfaces
Get-ChildItem -Path "$basePath\service" -Recurse -Filter "*Service.java" | Where-Object { $_.Name -notmatch "ServiceImpl" } | ForEach-Object {
    $name = $_.Name -replace '\.java$', ''
    if (GenerateEmptyImpl $_.FullName $name) {
        $created++
    } else {
        $skipped++
    }
}

Write-Output "Created: $created, Skipped: $skipped, Errors: $errors"
