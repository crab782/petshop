$entityDir = "E:\g\petshop\src\main\java\com\petshop\entity"
$results = @()

Get-ChildItem -Path $entityDir -Recurse -Filter "*.java" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $className = $_.BaseName
    $tableName = ""
    
    # Try @TableName annotation
    if ($content -match '@TableName\s*\(\s*value\s*=\s*"([^"]+)"\s*\)') {
        $tableName = $Matches[1]
    }
    elseif ($content -match '@TableName\s*\(\s*"([^"]+)"\s*\)') {
        $tableName = $Matches[1]
    }
    elseif ($content -match '@Table\s*\(\s*name\s*=\s*"([^"]+)"\s*\)') {
        $tableName = $Matches[1]
    }
    else {
        # Convert CamelCase to snake_case
        $snakeCase = $className -creplace '([a-z0-9])([A-Z])', '$1_$2' -creplace '([A-Z])([A-Z][a-z])', '$1_$2'
        $tableName = $snakeCase.ToLower()
    }
    
    $relativePath = $_.FullName.Replace("$entityDir\", "").Replace("\", "/")
    Write-Output "$tableName|$className|$relativePath"
} | Sort-Object
