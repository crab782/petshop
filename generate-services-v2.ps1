$projectRoot = "E:\g\petshop"
$serviceDir = "$projectRoot\src\main\java\com\petshop\service"
$createdCount = 0
$updatedCount = 0

function GetDefaultReturnValue {
    param([string]$returnType)
    $cleanType = $returnType -replace '\s+', ' '
    
    if ($cleanType -eq 'void') { return "" }
    if ($cleanType -match '^(boolean|Boolean)$') { return "return false;" }
    if ($cleanType -match '^(int|Integer|long|Long|short|Short|byte|Byte|BigDecimal)$') { return "return 0;" }
    if ($cleanType -match '^(float|Float|double|Double)$') { return "return 0.0;" }
    if ($cleanType -match '^(char|Character)$') { return "return ''\0'';" }
    if ($cleanType -match 'List') { return "return List.of();" }
    if ($cleanType -match 'Set') { return "return Set.of();" }
    if ($cleanType -match 'Map') { return "return Map.of();" }
    if ($cleanType -match '^\s*String\s*$') { return "return """";" }
    if ($cleanType -match 'Page') { return "return new Page<>();" }
    if ($cleanType -match 'Optional') { return "return Optional.empty();" }
    return "return null;"
}

function ProcessServiceFile {
    param(
        [string]$serviceFile,
        [string]$implFile,
        [string]$subDir
    )
    
    $serviceContent = Get-Content $serviceFile -Raw -Encoding UTF8
    
    # Extract package
    $packageMatch = [regex]::Match($serviceContent, 'package\s+([\w.]+)\s*;')
    if (-not $packageMatch.Success) { return }
    $servicePackage = $packageMatch.Groups[1].Value
    $implPackage = $servicePackage.Replace(".service", ".service.impl")
    if ($subDir) {
        $implPackage = "$implPackage.$subDir"
    }
    
    # Get interface name
    $interfaceMatch = [regex]::Match($serviceContent, '(?:public\s+)?interface\s+(\w+)')
    if (-not $interfaceMatch.Success) { return }
    $serviceName = $interfaceMatch.Groups[1].Value
    
    # Extract imports (for Page, etc)
    $imports = [regex]::Matches($serviceContent, 'import\s+([\w.]+)\s*;') | ForEach-Object { $_.Groups[1].Value }
    $needsPageImport = $imports -match 'com.baomidou.mybatisplus.extension.plugins.pagination.Page'
    $needsListImport = $imports -match 'java.util.List'
    $needsMapImport = $imports -match 'java.util.Map'
    $needsOptionalImport = $imports -match 'java.util.Optional'
    
    # Extract methods - improved pattern
    $methods = @()
    # Match method declarations spanning potentially multiple lines
    $methodPattern = '(?:public\s+|abstract\s+)*([\w<>,\s\[\]\?\.]+?)\s+(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s\.]+)?\s*;'
    $matches = [regex]::Matches($serviceContent, $methodPattern)
    
    foreach ($m in $matches) {
        $returnType = $m.Groups[1].Value.Trim()
        $methodName = $m.Groups[2].Value.Trim()
        $params = $m.Groups[3].Value.Trim()
        
        # Skip Object methods
        if ($methodName -in @("equals","hashCode","toString","getClass","notify","notifyAll","wait","clone","finalize")) { continue }
        
        $returnValue = GetDefaultReturnValue $returnType
        $methods += @{ ReturnType=$returnType; MethodName=$methodName; Params=$params; ReturnValue=$returnValue }
    }
    
    # Build import section
    $importSection = "import org.springframework.stereotype.Service;`n"
    if ($needsPageImport) { $importSection += "import com.baomidou.mybatisplus.extension.plugins.pagination.Page;`n" }
    if ($needsListImport) { $importSection += "import java.util.List;`n" }
    if ($needsMapImport) { $importSection += "import java.util.Map;`n" }
    if ($needsOptionalImport) { $importSection += "import java.util.Optional;`n" }
    
    # Build class content
    $content = "package $implPackage;`n`n"
    $content += "$importSection`n"
    $content += "@Service`n"
    $content += "public class ${serviceName}Impl implements ${serviceName} {`n"
    
    for ($i = 0; $i -lt $methods.Length; $i++) {
        $method = $methods[$i]
        $content += "`n    @Override`n"
        $content += "    public $($method.ReturnType) $($method.MethodName)($($method.Params)) {`n"
        if ($method.ReturnValue) {
            $content += "        $($method.ReturnValue)`n"
        } else {
            $content += "        // TODO: implement`n"
        }
        $content += "    }`n"
    }
    
    $content += "}
"
    
    # Write file
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFile, $content, $utf8NoBom)
}

# Get all Service interfaces
$serviceFiles = Get-ChildItem -Path $serviceDir -Recurse -Filter "*.java" | Where-Object {
    $_.Name -notlike "*Impl.java" -and $_.Name -like "*Service.java"
}

foreach ($sf in $serviceFiles) {
    # Calculate relative directory under service/
    $relPath = $sf.FullName.Substring($serviceDir.Length + 1)
    $relDir = Split-Path $relPath -Parent
    $subDir = if ($relDir) { $relDir -replace '\\', '.' } else { "" }
    
    # Build impl file path
    if ($subDir) {
        $implDirPath = "$serviceDir\impl\$subDir.Replace('.', '\')"
    } else {
        $implDirPath = "$serviceDir\impl"
    }
    
    $implFileName = $sf.BaseName + "Impl.java"
    $implFilePath = "$implDirPath\$implFileName"
    
    # Check if impl already exists and is non-empty
    if (Test-Path $implFilePath) {
        $existingContent = Get-Content $implFilePath -Raw -ErrorAction SilentlyContinue
        if ($existingContent -and $existingContent.Trim().Length -gt 0) {
            continue  # Skip non-empty existing files
        }
    }
    
    # Create directory if needed
    if (-not (Test-Path $implDirPath)) {
        New-Item -ItemType Directory -Path $implDirPath -Force | Out-Null
    }
    
    ProcessServiceFile -serviceFile $sf.FullName -implFile $implFilePath -subDir $subDir
    $createdCount++
    Write-Host "Created: $implFileName"
}

Write-Host "`nTotal created/updated: $createdCount"
