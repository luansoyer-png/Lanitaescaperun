Add-Type -AssemblyName System.Drawing
for ($i = 1; $i -le 10; $i++) {
    $f = "fase{0:D2}" -f $i
    $p = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\$f\fundos\fundo.png"
    if (Test-Path $p) {
        $img = [System.Drawing.Image]::FromFile($p)
        Write-Output "$f fundo: $($img.Width)x$($img.Height)"
        $img.Dispose()
    }
    $pn = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\$f\fundos\fundo_noite.png"
    if (Test-Path $pn) {
        $img = [System.Drawing.Image]::FromFile($pn)
        Write-Output "$f noite: $($img.Width)x$($img.Height)"
        $img.Dispose()
    }
    $pg = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\$f\fundos\fundo_game_over.png"
    if (Test-Path $pg) {
        $img = [System.Drawing.Image]::FromFile($pg)
        Write-Output "$f go: $($img.Width)x$($img.Height)"
        $img.Dispose()
    }
}

