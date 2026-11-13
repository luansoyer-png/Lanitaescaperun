$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (!(Test-Path $edge)) {
    $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
}
$url = "file:///c:/Users/luanm/OneDrive/Área de Trabalho/Programação/Lanita-Run/index.html"
$out = & $edge --headless --disable-gpu --dump-dom $url 2>&1
Write-Output "DOM Length: $($out.Length)"
if ($out -match "btn-menu-multiplayer") {
    Write-Output "Multiplayer button found in DOM!"
}

