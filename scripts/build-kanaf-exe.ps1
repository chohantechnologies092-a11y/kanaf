$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (!(Test-Path $csc)) {
    throw "C# compiler not found at $csc"
}

Write-Host "=== [1/7] Syntax check server.js & printerHelper.js ==="
& node -c "$root\server.js"
if ($LASTEXITCODE -ne 0) { throw "server.js syntax error" }
& node -c "$root\printerHelper.js"
if ($LASTEXITCODE -ne 0) { throw "printerHelper.js syntax error" }

Write-Host "=== [2/7] Generating genuine Kanaf Windows Icon (assets\kanaf.ico) ==="
Add-Type -AssemblyName System.Drawing
$srcPng = if (Test-Path "$root\assets\icon.png") { "$root\assets\icon.png" } else { "$root\assets\images\kanaf-logo.png" }
$icoOut = "$root\assets\kanaf.ico"

$sizes = @(256, 64, 48, 32, 16)
$pngBlobs = @()
$srcImg = [System.Drawing.Image]::FromFile($srcPng)
try {
    foreach ($sz in $sizes) {
        $bmp = New-Object System.Drawing.Bitmap($sz, $sz)
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.Clear([System.Drawing.Color]::Transparent)
        $g.DrawImage($srcImg, 0, 0, $sz, $sz)
        $g.Dispose()
        $ms = New-Object System.IO.MemoryStream
        $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $bmp.Dispose()
        $pngBlobs += ,($sz, $ms.ToArray())
        $ms.Dispose()
    }
} finally {
    $srcImg.Dispose()
}

$fs = New-Object System.IO.FileStream($icoOut, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write)
$bw = New-Object System.IO.BinaryWriter($fs)
try {
    $bw.Write([UInt16]0)
    $bw.Write([UInt16]1)
    $bw.Write([UInt16]$pngBlobs.Count)
    $offset = 6 + (16 * $pngBlobs.Count)
    foreach ($item in $pngBlobs) {
        $sz = $item[0]
        $bytes = $item[1]
        $dimByte = if ($sz -ge 256) { [byte]0 } else { [byte]$sz }
        $bw.Write($dimByte)
        $bw.Write($dimByte)
        $bw.Write([byte]0)
        $bw.Write([byte]0)
        $bw.Write([UInt16]1)
        $bw.Write([UInt16]32)
        $bw.Write([UInt32]$bytes.Length)
        $bw.Write([UInt32]$offset)
        $offset += $bytes.Length
    }
    foreach ($item in $pngBlobs) {
        $bw.Write($item[1])
    }
} finally {
    $bw.Dispose()
    $fs.Dispose()
}
Write-Host "Generated $icoOut ($((Get-Item $icoOut).Length) bytes)"

Write-Host "=== [3/7] Ensuring static assets in dist\ ==="
if (!(Test-Path "$root\dist\index.html")) {
    throw "dist\index.html missing! Run 'npm run build' first."
}
if (Test-Path "$root\public\_redirects") {
    Copy-Item "$root\public\_redirects" "$root\dist\_redirects" -Force
}
if (Test-Path "$root\public\site") {
    New-Item -ItemType Directory -Path "$root\dist\site" -Force | Out-Null
    Copy-Item "$root\public\site\*" "$root\dist\site" -Recurse -Force
}
if (Test-Path "$root\public\menu-images") {
    New-Item -ItemType Directory -Path "$root\dist\menu-images" -Force | Out-Null
    Copy-Item "$root\public\menu-images\*" "$root\dist\menu-images" -Recurse -Force
}

Write-Host "=== [4/7] Compiling RawPrinter.exe, KanafServer.exe, KanafPOS.exe ==="
New-Item -ItemType Directory -Path "$root\bin" -Force | Out-Null

& $csc /nologo /optimize+ /target:exe /out:"$root\bin\RawPrinter.exe" "$root\printer_src\RawPrinter.cs"
if ($LASTEXITCODE -ne 0) { throw "Failed to compile RawPrinter.exe" }

& $csc /nologo /optimize+ /target:winexe /out:"$root\KanafServer.exe" /win32icon:"$icoOut" /r:System.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll "$root\desktop_src\KanafServer.cs"
if ($LASTEXITCODE -ne 0) { throw "Failed to compile KanafServer.exe" }

& $csc /nologo /optimize+ /target:winexe /out:"$root\KanafPOS.exe" /win32icon:"$icoOut" /r:System.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll "$root\desktop_src\KanafPOS.cs"
if ($LASTEXITCODE -ne 0) { throw "Failed to compile KanafPOS.exe" }

Write-Host "=== [5/7] Staging portable Kanaf Payload (with bundled node.exe + ws + RawPrinter + 4-printer config) ==="
$releaseDir = "$root\release"
$stageDir = "$releaseDir\payload_stage"
$otaStageDir = "$releaseDir\ota_stage"
if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }
if (Test-Path $otaStageDir) { Remove-Item $otaStageDir -Recurse -Force }
New-Item -ItemType Directory -Path $stageDir -Force | Out-Null
New-Item -ItemType Directory -Path $otaStageDir -Force | Out-Null

$nodePath = (Get-Command node).Source
Write-Host "Bundling Node runtime: $nodePath"

Copy-Item "$root\KanafPOS.exe" "$stageDir\KanafPOS.exe" -Force
Copy-Item "$root\KanafServer.exe" "$stageDir\KanafServer.exe" -Force
Copy-Item $nodePath "$stageDir\node.exe" -Force
Copy-Item "$root\server.js" "$stageDir\server.js" -Force
Copy-Item "$root\printerHelper.js" "$stageDir\printerHelper.js" -Force
Copy-Item "$root\kanaf-pos-config.json" "$stageDir\kanaf-pos-config.seed.json" -Force
Copy-Item "$root\kanaf-data.json" "$stageDir\kanaf-data.seed.json" -Force

New-Item -ItemType Directory -Path "$stageDir\bin" -Force | Out-Null
Copy-Item "$root\bin\RawPrinter.exe" "$stageDir\bin\RawPrinter.exe" -Force

New-Item -ItemType Directory -Path "$stageDir\assets" -Force | Out-Null
Copy-Item "$icoOut" "$stageDir\assets\kanaf.ico" -Force
if (Test-Path "$root\assets\images\kanaf-logo.png") {
    Copy-Item "$root\assets\images\kanaf-logo.png" "$stageDir\assets\kanaf-logo.png" -Force
}

New-Item -ItemType Directory -Path "$stageDir\node_modules\ws" -Force | Out-Null
Copy-Item "$root\node_modules\ws\*" "$stageDir\node_modules\ws" -Recurse -Force

New-Item -ItemType Directory -Path "$stageDir\dist" -Force | Out-Null
Copy-Item "$root\dist\*" "$stageDir\dist" -Recurse -Force

if (Test-Path "$root\public\menu-images") {
    New-Item -ItemType Directory -Path "$stageDir\public\menu-images" -Force | Out-Null
    Copy-Item "$root\public\menu-images\*" "$stageDir\public\menu-images" -Recurse -Force
}

# Also stage lightweight OTA update bundle (code + UI + new knf-* dish photos, NEVER data/config!)
Copy-Item "$root\server.js" "$otaStageDir\server.js" -Force
Copy-Item "$root\printerHelper.js" "$otaStageDir\printerHelper.js" -Force
New-Item -ItemType Directory -Path "$otaStageDir\dist" -Force | Out-Null
Get-ChildItem -Path "$root\dist" | Where-Object { $_.Name -ne "menu-images" } | ForEach-Object {
    Copy-Item $_.FullName -Destination (Join-Path "$otaStageDir\dist" $_.Name) -Recurse -Force
}
if (Test-Path "$root\public\menu-images") {
    $newKnfImgs = Get-ChildItem -Path "$root\public\menu-images\knf-*.jpg" -ErrorAction SilentlyContinue
    if ($newKnfImgs) {
        New-Item -ItemType Directory -Path "$otaStageDir\dist\menu-images" -Force | Out-Null
        New-Item -ItemType Directory -Path "$otaStageDir\public\menu-images" -Force | Out-Null
        foreach ($img in $newKnfImgs) {
            Copy-Item $img.FullName "$otaStageDir\dist\menu-images\$($img.Name)" -Force
            Copy-Item $img.FullName "$otaStageDir\public\menu-images\$($img.Name)" -Force
        }
    }
}

Write-Host "=== [6/7] Compressing KanafPayload.zip & kanaf-ota-update.zip ==="
Add-Type -AssemblyName System.IO.Compression.FileSystem
$payloadZip = "$releaseDir\KanafPayload.zip"
$otaZip = "$releaseDir\kanaf-ota-update.zip"
if (Test-Path $payloadZip) { Remove-Item $payloadZip -Force }
if (Test-Path $otaZip) { Remove-Item $otaZip -Force }

[System.IO.Compression.ZipFile]::CreateFromDirectory($stageDir, $payloadZip, [System.IO.Compression.CompressionLevel]::Optimal, $false)
[System.IO.Compression.ZipFile]::CreateFromDirectory($otaStageDir, $otaZip, [System.IO.Compression.CompressionLevel]::Optimal, $false)

$verLine = Select-String -Path "$root\server.js" -Pattern "const SERVER_WEB_VERSION\s*=\s*(\d+)" | Select-Object -First 1
$webVer = if ($verLine) { [int]$verLine.Matches[0].Groups[1].Value } else { 112 }
$manifestObj = @{
    webVersion = $webVer
    version = $webVer
    publishedAt = (Get-Date).ToString("o")
    notes = "Kanaf Sweets & Bakers v$webVer (Centered KOT, Crisp Paid Bill, Sweets & Bakers Branding, Auto Background OTA)"
    zipUrl = "https://raw.githubusercontent.com/chohantechnologies092-a11y/kanaf/main/ota/kanaf-ota-update.zip"
}
$manifestJson = $manifestObj | ConvertTo-Json -Depth 4
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText("$releaseDir\kanaf-update.json", $manifestJson, $utf8NoBom)

# Publish OTA files into repo paths (`public/kanaf-update.json` + `ota/kanaf-ota-update.zip`) so 1 git push updates all client PCs remotely!
New-Item -ItemType Directory -Path "$root\ota" -Force | Out-Null
Copy-Item $otaZip "$root\ota\kanaf-ota-update.zip" -Force
[System.IO.File]::WriteAllText("$root\public\kanaf-update.json", $manifestJson, $utf8NoBom)

Write-Host "=== [7/7] Compiling standalone KanafPOS-Setup.exe ==="
$setupExe = "$root\KanafPOS-Setup.exe"
$setupReleaseExe = "$releaseDir\KanafPOS-Setup.exe"
if (Test-Path $setupExe) { Remove-Item $setupExe -Force }

& $csc /nologo /optimize+ /target:winexe /out:"$setupExe" /win32icon:"$icoOut" `
    /r:System.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll `
    /res:"$payloadZip,KanafPayload.zip" `
    "$root\desktop_src\KanafSetup.cs"
if ($LASTEXITCODE -ne 0) { throw "Failed to compile KanafPOS-Setup.exe" }

Copy-Item $setupExe $setupReleaseExe -Force

# Cleanup temp stage dirs
Remove-Item $stageDir -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $otaStageDir -Recurse -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "=========================================================="
Write-Host "KANAF POS WINDOWS EXE BUILD SUCCEEDED!"
Write-Host "  Installer : $setupExe ($([math]::Round((Get-Item $setupExe).Length / 1MB, 2)) MB)"
Write-Host "  Launcher  : $root\KanafPOS.exe ($([math]::Round((Get-Item "$root\KanafPOS.exe").Length / 1KB, 1)) KB)"
Write-Host "  Hub App   : $root\KanafServer.exe ($([math]::Round((Get-Item "$root\KanafServer.exe").Length / 1KB, 1)) KB)"
Write-Host "  USB Print : $root\bin\RawPrinter.exe ($([math]::Round((Get-Item "$root\bin\RawPrinter.exe").Length / 1KB, 1)) KB)"
Write-Host "  OTA Zip   : $otaZip ($([math]::Round((Get-Item $otaZip).Length / 1MB, 2)) MB)"
Write-Host "=========================================================="
