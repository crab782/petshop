$files = Get-ChildItem -Path ".\src\main\java\com\petshop\service" -Recurse -Filter *.java -File

foreach ($file in $files) {
    try {
        $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
        if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
            # UTF-8 BOM detected
            $newBytes = New-Object byte[] ($bytes.Length - 3)
            [System.Array]::Copy($bytes, 3, $newBytes, 0, $bytes.Length - 3)
            [System.IO.File]::WriteAllBytes($file.FullName, $newBytes)
            Write-Host "Removed BOM from: $($file.Name)"
        }
    } catch {
        Write-Host "Error processing $($file.Name): $_"
    }
}

Write-Host "BOM removal completed."
