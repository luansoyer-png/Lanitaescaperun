Add-Type -AssemblyName System.Drawing
for ($i = 1; $i -le 10; $i++) {
    $f = "fase{0:D2}" -f $i
    $pg = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\$f\fundos\fundo_game_over.png"
    if (Test-Path $pg) {
        $h = Get-FileHash $pg
        Write-Output "$f go: $($h.Hash.Substring(0, 10))"
    }
}

