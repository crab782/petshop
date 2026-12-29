$ErrorActionPreference = 'Stop'
$basePath = 'E:\g\petshop\src\main\java\com\petshop\service'

$serviceFiles = Get-ChildItem -Path $basePath -Filter '*Service.java' -Recurse | Where-Object { $_.Name -notmatch 'ServiceImpl\.java$' }

Write-Host ('Found ' + $serviceFiles.Count + ' Service interface files')

$missingImpls = @()

foreach ($serviceFile in $serviceFiles) {
    $serviceName = $serviceFile.BaseName
    $serviceDir = $serviceFile.DirectoryName
    $relativeDir = $serviceDir.Replace($basePath, '').TrimStart('\')
    
    if ($relativeDir) {
        $implDir = [System.IO.Path]::Combine($basePath, 'impl', $relativeDir)
    } else {
        $implDir = [System.IO.Path]::Combine($basePath, 'impl')
    }
    
    $implFile = [System.IO.Path]::Combine($implDir, $serviceName + 'Impl.java')
    
    if (-not (Test-Path $implFile)) {
        $entry = New-Object PSObject -Property @{
            ServiceName = $serviceName
            ServicePath = $serviceFile.FullName
            MissingImplPath = $implFile
            ImplDir = $implDir
        }
        $missingImpls += $entry
    }
}

Write-Host ('Missing ServiceImpl classes: ' + $missingImpls.Count)

foreach ($missing in $missingImpls) {
    Write-Host ('[' + $missing.ServiceName + ']')
    Write-Host ('  Service: ' + $missing.ServicePath)
    Write-Host ('  Impl: ' + $missing.MissingImplPath)
}

$missingImpls | ConvertTo-Json -Depth 3 | Out-File -FilePath 'E:\g\petshop\missing_service_impls.json' -Encoding UTF8

Write-Host 'Missing list saved to E:\g\petshop\missing_service_impls.json'
