$ErrorActionPreference = "Continue"
$basePath = "E:\g\petshop\src\main\java\com\petshop\service\crm"
$implPath = Join-Path $basePath "impl"

$serviceFiles = Get-ChildItem -Path $basePath -Filter "*Service.java" | Where-Object { $_.Name -notmatch "ServiceImpl" }
$created = 0

foreach ($file in $serviceFiles) {
    $serviceName = $file.Name -replace '\.java$', ''
    $implName = "${serviceName}Impl"
    $implFile = Join-Path $implPath "${implName}.java"
    
    if (Test-Path $implFile) { continue }
    
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    # Extract interface name
    $implContent = @"
package com.petshop.service.crm.impl;

import $serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
    
    [System.IO.File]::WriteAllText($implFile, $implContent, (New-Object System.Text.UTF8Encoding $false))
    $created++
}

Write-Host "Created $created CRM service implementations"
