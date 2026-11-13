$tmp = Join-Path $env:TEMP "edge_out.html"
$userData = Join-Path $env:TEMP "edge_user_data"
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "file:///c:/Users/luanm/OneDrive/Área de Trabalho/Programação/Lanita-Run/diversos/test_mp.html"
& $edge --headless=new --disable-gpu --virtual-time-budget=2000 --user-data-dir="$userData" --dump-dom "$url" | Out-File -FilePath $tmp -Encoding utf8
if (Test-Path $tmp) {
    $content = Get-Content $tmp -Raw
    if ($content -match '<div id="results">(.*?)</div>') {
        Write-Output "RESULTS:`n$($matches[1])"
    } else {
        Write-Output "Results not found. Output sample: $($content.Substring(0, [Math]::Min(300, $content.Length)))"
    }
}
