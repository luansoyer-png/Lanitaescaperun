$tmp = Join-Path $env:TEMP "edge_full_test_out.html"
$content = Get-Content $tmp -Raw
Write-Output "Length: $($content.Length)"
Write-Output "Snippet: $($content.Substring(0, [Math]::Min(500, $content.Length)))"

