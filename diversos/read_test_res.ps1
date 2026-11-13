$p = Join-Path $env:TEMP "edge_out_index.html"
$c = Get-Content $p -Raw
if ($c -match '<div id="automated-mp-test-results">(.*?)</div>') {
    Write-Output "RESULTS: $($matches[1])"
} else {
    Write-Output "Not found"
}

