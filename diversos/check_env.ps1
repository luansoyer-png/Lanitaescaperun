$tools = @()

# Check Unity
$unityPaths = @(
    "C:\Program Files\Unity\Editor\Unity.exe",
    "C:\Program Files\Unity Hub\Unity Hub.exe",
    "C:\Program Files\Unity\Hub\Editor",
    "C:\Program Files (x86)\Unity Hub\Unity Hub.exe",
    "$env:LOCALAPPDATA\Programs\unity-hub\Unity Hub.exe"
)
foreach ($p in $unityPaths) {
    if (Test-Path $p) { $tools += "Found: $p" }
}

# Search Unity Hub Editors
$hubEditorDir = "C:\Program Files\Unity\Hub\Editor"
if (Test-Path $hubEditorDir) {
    Get-ChildItem $hubEditorDir | ForEach-Object { $tools += "Unity Editor: $($_.FullName)" }
}

# Check .NET and MSBuild
$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
if ($dotnet) { $tools += "dotnet: $($dotnet.Source)" }
$csc = Get-Command csc -ErrorAction SilentlyContinue
if ($csc) { $tools += "csc: $($csc.Source)" }
$msbuild = Get-Command msbuild -ErrorAction SilentlyContinue
if ($msbuild) { $tools += "msbuild: $($msbuild.Source)" }

# Check Android SDK / ADB
$adb = Get-Command adb -ErrorAction SilentlyContinue
if ($adb) { $tools += "adb: $($adb.Source)" }
$androidHome = $env:ANDROID_HOME
if ($androidHome) { $tools += "ANDROID_HOME: $androidHome" }
$androidSdk = "$env:LOCALAPPDATA\Android\Sdk"
if (Test-Path $androidSdk) { $tools += "Android SDK: $androidSdk" }

if ($tools.Count -eq 0) {
    Write-Output "No Unity or Android tools found."
} else {
    $tools | ForEach-Object { Write-Output $_ }
}

