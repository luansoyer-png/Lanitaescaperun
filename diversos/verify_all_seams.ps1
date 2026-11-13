Add-Type -AssemblyName System.Drawing

function TestSeamlessness($phaseNum, $phaseName) {
    $f = "fase{0:D2}" -f $phaseNum
    $dir = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\$f\fundos"
    $files = @("fundo.png", "fundo_noite.png", "fundo_game_over.png")
    
    foreach ($file in $files) {
        $path = Join-Path $dir $file
        if (!(Test-Path $path)) {
            Write-Output "[$f - $phaseName] $file : MISSING"
            continue
        }
        $b = [System.Drawing.Bitmap]::FromFile($path)
        $w = $b.Width
        $h = $b.Height
        $diffSum = 0
        $maxDiff = 0
        for ($y = 0; $y -lt $h; $y++) {
            $c0 = $b.GetPixel(0, $y)
            $c1 = $b.GetPixel($w - 1, $y)
            $diff = [Math]::Abs($c0.R - $c1.R) + [Math]::Abs($c0.G - $c1.G) + [Math]::Abs($c0.B - $c1.B)
            $diffSum += $diff
            if ($diff -gt $maxDiff) { $maxDiff = $diff }
        }
        $avgDiff = $diffSum / $h
        $b.Dispose()
        Write-Output "[$f - $phaseName] $file : $($w)x$($h) | Avg Diff: $([Math]::Round($avgDiff, 4)) | Max Diff: $maxDiff"
    }
}

TestSeamlessness 4 "Cidade do México"
TestSeamlessness 5 "Havaí"
TestSeamlessness 6 "Ushuaia"
TestSeamlessness 7 "Luanda"
TestSeamlessness 8 "Sidney"
TestSeamlessness 9 "Londres"
TestSeamlessness 10 "Paris"

