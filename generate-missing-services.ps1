# PowerShell 脚本：生成缺失的 ServiceImpl 实现类
# 项目根目录
$projectRoot = "E:\g\petshop"
$serviceDir = "$projectRoot\src\main\java\com\petshop\service"
$implDir = "$serviceDir\impl"

$createdFiles = @()

# 获取所有 Service 接口文件（不包含 Impl 的）
$serviceFiles = Get-ChildItem -Path $serviceDir -Recurse -Filter "*.java" | Where-Object {
    $_.Name -notlike "*Impl.java" -and $_.Name -like "*Service.java"
}

foreach ($serviceFile in $serviceFiles) {
    $serviceName = $serviceFile.BaseName
    $implFileName = "${serviceName}Impl.java"
    
    # 计算相对路径
    $relativePath = $serviceFile.FullName.Replace($serviceDir, "").TrimStart("\")
    $relativeDir = Split-Path $relativePath -Parent
    
    # 构建 Impl 文件路径
    if ($relativeDir) {
        $implDirPath = "$implDir\$relativeDir"
    } else {
        $implDirPath = $implDir
    }
    
    $implFilePath = "$implDirPath\$implFileName"
    
    # 检查是否已存在
    if (Test-Path $implFilePath) {
        continue
    }
    
    # 确保目录存在
    if (-not (Test-Path $implDirPath)) {
        New-Item -ItemType Directory -Path $implDirPath -Force | Out-Null
    }
    
    # 读取接口文件内容
    $serviceContent = Get-Content $serviceFile.FullName -Raw -Encoding UTF8
    
    # 解析包名
    $packageMatch = [regex]::Match($serviceContent, 'package\s+([\w.]+)\s*;')
    if ($packageMatch.Success) {
        $servicePackage = $packageMatch.Groups[1].Value
        $implPackage = $servicePackage.Replace(".service", ".service.impl")
    } else {
        Write-Host "无法解析包名: $($serviceFile.FullName)" -ForegroundColor Yellow
        continue
    }
    
    # 提取接口方法
    $methods = @()
    $methodPattern = '(?:public\s+)?(?:abstract\s+)?([\w<>,\s\[\]]+)\s+(\w+)\s*\(([^)]*)\)(?:\s*throws\s+[\w,\s]+)?\s*;'
    
    $matches = [regex]::Matches($serviceContent, $methodPattern)
    foreach ($match in $matches) {
        $returnType = $match.Groups[1].Value.Trim()
        $methodName = $match.Groups[2].Value.Trim()
        $params = $match.Groups[3].Value.Trim()
        
        # 跳过常见的方法名模式（来自Object的方法）
        if ($methodName -in @("equals", "hashCode", "toString", "getClass", "notify", "notifyAll", "wait")) {
            continue
        }
        
        # 确定默认返回值
        $returnValue = Get-DefaultReturnValue -returnType $returnType
        
        $methods += @{
            ReturnType = $returnType
            MethodName = $methodName
            Params = $params
            ReturnValue = $returnValue
        }
    }
    
    # 生成 Impl 文件内容
    $implContent = GenerateImplContent -implPackage $implPackage -serviceName $serviceName -methods $methods
    
    # 写入文件（UTF8 无 BOM）
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFilePath, $implContent, $utf8NoBom)
    
    $createdFiles += $implFilePath
    Write-Host "已创建: $implFileName" -ForegroundColor Green
}

function Get-DefaultReturnValue {
    param([string]$returnType)
    
    # 清理返回类型
    $cleanType = $returnType -replace '\s+', ' '
    
    if ($cleanType -eq 'void') {
        return ""
    } elseif ($cleanType -match '^(boolean|Boolean)$') {
        return "return false;"
    } elseif ($cleanType -match '^(int|Integer|long|Long|short|Short|byte|Byte)$') {
        return "return 0;"
    } elseif ($cleanType -match '^(float|Float|double|Double)$') {
        return "return 0.0;"
    } elseif ($cleanType -match '^(char|Character)$') {
        return "return '\0';"
    } elseif ($cleanType -match 'List') {
        return "return List.of();"
    } elseif ($cleanType -match 'Set') {
        return "return Set.of();"
    } elseif ($cleanType -match 'Map') {
        return "return Map.of();"
    } elseif ($cleanType -match '^\s*String\s*$') {
        return "return """";"
    } elseif ($cleanType -match 'Optional') {
        return "return Optional.empty();"
    } else {
        return "return null;"
    }
}

function GenerateImplContent {
    param(
        [string]$implPackage,
        [string]$serviceName,
        [array]$methods
    )
    
    $baseServiceName = $serviceName -replace 'Service$', ''
    
    $sb = @"
package $implPackage;

import org.springframework.stereotype.Service;
import com.petshop.service.${serviceName};

@Service
public class ${serviceName}Impl implements ${serviceName} {

"@

    foreach ($method in $methods) {
        $sb += "    @Override`n"
        $sb += "    public $($method.ReturnType) $($method.MethodName)($($method.Params)) {`n"
        
        if ($method.ReturnValue) {
            $sb += "        $($method.ReturnValue)`n"
        } else {
            $sb += "        // TODO: 实现逻辑`n"
        }
        
        $sb += "    }`n"
        
        if ($method -ne $methods[-1]) {
            $sb += "`n"
        }
    }
    
    $sb += "}
"
    return $sb
}

# 输出结果
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "完成！共创建 $($createdFiles.Count) 个 ServiceImpl 文件" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if ($createdFiles.Count -gt 0) {
    Write-Host "`n创建的文件列表:" -ForegroundColor Yellow
    $createdFiles | ForEach-Object { Write-Host "  $_" }
}
