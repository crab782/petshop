param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('major', 'minor', 'patch')]
    [string]$VersionType,
    
    [Parameter(Mandatory = $false)]
    [string]$Message = "",
    
    [Parameter(Mandatory = $false)]
    [switch]$SkipBuild = $false,
    
    [Parameter(Mandatory = $false)]
    [switch]$SkipTests = $false,
    
    [Parameter(Mandatory = $false)]
    [switch]$DryRun = $false
)

$ErrorActionPreference = "Stop"
$ProjectRoot = $PSScriptRoot | Split-Path -Parent
$FrontendDir = Join-Path $ProjectRoot "petshop-vue"

function Write-Step {
    param([string]$Message)
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "  $Message" -ForegroundColor Cyan
    Write-Host "========================================`n" -ForegroundColor Cyan
}

function Get-CurrentVersion {
    $packageJsonPath = Join-Path $FrontendDir "package.json"
    $packageJson = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
    return $packageJson.version
}

function Update-Version {
    param(
        [string]$CurrentVersion,
        [string]$VersionType
    )
    
    $versionParts = $CurrentVersion.Split('.')
    $major = [int]$versionParts[0]
    $minor = [int]$versionParts[1]
    $patch = [int]$versionParts[2]
    
    switch ($VersionType) {
        'major' {
            $major++
            $minor = 0
            $patch = 0
        }
        'minor' {
            $minor++
            $patch = 0
        }
        'patch' {
            $patch++
        }
    }
    
    return "$major.$minor.$patch"
}

function Update-PackageJson {
    param([string]$NewVersion)
    
    $packageJsonPath = Join-Path $FrontendDir "package.json"
    $packageJson = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
    $packageJson.version = $NewVersion
    $packageJson | ConvertTo-Json -Depth 100 | Set-Content $packageJsonPath -Encoding UTF8
    
    Write-Host "Updated package.json version to $NewVersion" -ForegroundColor Green
}

function Run-Tests {
    Write-Step "Running Tests"
    
    Push-Location $FrontendDir
    try {
        Write-Host "Running type check..." -ForegroundColor Yellow
        npm run type-check
        if ($LASTEXITCODE -ne 0) {
            throw "Type check failed"
        }
        
        Write-Host "Running lint..." -ForegroundColor Yellow
        npm run lint
        if ($LASTEXITCODE -ne 0) {
            throw "Lint failed"
        }
        
        Write-Host "Running unit tests..." -ForegroundColor Yellow
        npm run test
        if ($LASTEXITCODE -ne 0) {
            throw "Unit tests failed"
        }
        
        Write-Host "All tests passed!" -ForegroundColor Green
    }
    finally {
        Pop-Location
    }
}

function Build-Application {
    Write-Step "Building Application"
    
    Push-Location $FrontendDir
    try {
        Write-Host "Cleaning previous build..." -ForegroundColor Yellow
        if (Test-Path "out") {
            Remove-Item -Path "out" -Recurse -Force
        }
        if (Test-Path "dist_electron") {
            Remove-Item -Path "dist_electron" -Recurse -Force
        }
        
        Write-Host "Building renderer process..." -ForegroundColor Yellow
        npm run build
        if ($LASTEXITCODE -ne 0) {
            throw "Build failed"
        }
        
        Write-Host "Building Electron app..." -ForegroundColor Yellow
        npm run electron:build
        if ($LASTEXITCODE -ne 0) {
            throw "Electron build failed"
        }
        
        Write-Host "Build completed successfully!" -ForegroundColor Green
    }
    finally {
        Pop-Location
    }
}

function Create-GitTag {
    param(
        [string]$Version,
        [string]$Message
    )
    
    Write-Step "Creating Git Tag"
    
    $tagName = "v$Version"
    $tagMessage = if ($Message) { "Release $tagName - $Message" } else { "Release $tagName" }
    
    Write-Host "Creating tag: $tagName" -ForegroundColor Yellow
    git tag -a $tagName -m $tagMessage
    
    Write-Host "Tag created: $tagName" -ForegroundColor Green
}

function Push-Changes {
    param([string]$Version)
    
    Write-Step "Pushing Changes"
    
    $tagName = "v$Version"
    
    Write-Host "Pushing to remote..." -ForegroundColor Yellow
    git push origin HEAD:main
    git push origin $tagName
    
    Write-Host "Changes pushed successfully!" -ForegroundColor Green
}

function Generate-ReleaseNotes {
    param(
        [string]$Version,
        [string]$PreviousVersion
    )
    
    Write-Step "Generating Release Notes"
    
    $releaseNotesPath = Join-Path $ProjectRoot "RELEASE_NOTES.md"
    $tagName = "v$Version"
    $previousTag = "v$PreviousVersion"
    
    $releaseNotes = @"
# Release $tagName

## Version
- Version: $Version
- Previous Version: $PreviousVersion
- Release Date: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## Changes

### Commits since $previousTag
"@

    try {
        $commits = git log --pretty=format:"- %s (%h)" $previousTag..HEAD 2>$null
        if ($commits) {
            $releaseNotes += "`n$commits"
        }
    }
    catch {
        $releaseNotes += "`n- No commit history available"
    }
    
    $releaseNotes | Out-File -FilePath $releaseNotesPath -Encoding UTF8
    
    Write-Host "Release notes generated: $releaseNotesPath" -ForegroundColor Green
}

function Show-BuildInfo {
    param([string]$Version)
    
    Write-Step "Build Information"
    
    $distPath = Join-Path $FrontendDir "dist_electron"
    
    if (Test-Path $distPath) {
        Write-Host "Build artifacts:" -ForegroundColor Yellow
        Get-ChildItem -Path $distPath -File | ForEach-Object {
            $sizeInMB = [math]::Round($_.Length / 1MB, 2)
            Write-Host "  - $($_.Name) ($sizeInMB MB)" -ForegroundColor White
        }
        
        $totalSize = (Get-ChildItem -Path $distPath -File | Measure-Object -Property Length -Sum).Sum
        $totalSizeInMB = [math]::Round($totalSize / 1MB, 2)
        Write-Host "`nTotal size: $totalSizeInMB MB" -ForegroundColor Green
        
        if ($totalSizeInMB -gt 150) {
            Write-Host "Warning: Build size exceeds 150MB!" -ForegroundColor Red
        }
    }
}

try {
    Write-Step "Release Script Started"
    
    $currentVersion = Get-CurrentVersion
    Write-Host "Current version: $currentVersion" -ForegroundColor White
    
    $newVersion = Update-Version -CurrentVersion $currentVersion -VersionType $VersionType
    Write-Host "New version: $newVersion" -ForegroundColor White
    
    if ($DryRun) {
        Write-Host "`n[DRY RUN] No changes will be made" -ForegroundColor Yellow
        Write-Host "Would update version from $currentVersion to $newVersion" -ForegroundColor Yellow
        exit 0
    }
    
    if (-not $SkipTests) {
        Run-Tests
    }
    else {
        Write-Host "Skipping tests..." -ForegroundColor Yellow
    }
    
    Update-PackageJson -NewVersion $newVersion
    
    if (-not $SkipBuild) {
        Build-Application
        Show-BuildInfo -Version $newVersion
    }
    else {
        Write-Host "Skipping build..." -ForegroundColor Yellow
    }
    
    Generate-ReleaseNotes -Version $newVersion -PreviousVersion $currentVersion
    
    Create-GitTag -Version $newVersion -Message $Message
    
    Push-Changes -Version $newVersion
    
    Write-Step "Release Completed Successfully!"
    Write-Host "Version $newVersion has been released!" -ForegroundColor Green
    Write-Host "Check GitHub Releases for the build artifacts." -ForegroundColor White
}
catch {
    Write-Error "Release failed: $_"
    Write-Host "`nRollback instructions:" -ForegroundColor Yellow
    Write-Host "  git tag -d v$newVersion" -ForegroundColor White
    Write-Host "  git reset --hard HEAD~1" -ForegroundColor White
    exit 1
}
