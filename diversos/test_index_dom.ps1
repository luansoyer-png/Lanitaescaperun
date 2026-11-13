$tmp = Join-Path $env:TEMP "edge_out_index.html"
$userData = Join-Path $env:TEMP "edge_user_data_idx"
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "file:///c:/Users/luanm/OneDrive/Área de Trabalho/Programação/Lanita-Run/index.html"
& $edge --headless=new --disable-gpu --virtual-time-budget=2000 --user-data-dir="$userData" --dump-dom "$url" | Out-File -FilePath $tmp -Encoding utf8
if (Test-Path $tmp) {
    $content = Get-Content $tmp -Raw
    Write-Output "Index DOM length: $($content.Length)"
    if ($content -match 'window\.lanitaGame') {
        Write-Output "Found lanitaGame text"
    }
}

