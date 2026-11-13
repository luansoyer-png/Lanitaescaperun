$tmp = Join-Path $env:TEMP "edge_full_test_out.html"
$userData = Join-Path $env:TEMP "edge_user_data_full"
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "file:///c:/Users/luanm/OneDrive/Área de Trabalho/Programação/Lanita-Run/diversos/test_all_features.html"
& $edge --headless=new --disable-gpu --virtual-time-budget=3000 --user-data-dir="$userData" --dump-dom "$url" | Out-File -FilePath $tmp -Encoding utf8
if (Test-Path $tmp) {
    $content = Get-Content $tmp -Raw
    if ($content -match '<div id="test-log">(.*?)</div>') {
        Write-Output "=== FULL TEST RESULTS ===`n$($matches[1])"
    } else {
        Write-Output "Test log not found."
    }
}

