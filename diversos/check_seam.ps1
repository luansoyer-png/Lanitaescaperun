Add-Type -AssemblyName System.Drawing
function CheckSeam($path) {
    if (!(Test-Path $path)) { return "NOT FOUND" }
    $b = [System.Drawing.Bitmap]::FromFile($path)
    $w = $b.Width
    $h = $b.Height
    $diffSum = 0
    for ($y = 0; $y -lt $h; $y += 4) {
        $c0 = $b.GetPixel(0, $y)
        $c1 = $b.GetPixel($w - 1, $y)
        $diff = [Math]::Abs($c0.R - $c1.R) + [Math]::Abs($c0.G - $c1.G) + [Math]::Abs($c0.B - $c1.B)
        $diffSum += $diff
    }
    $avgDiff = $diffSum / ($h / 4)
    $b.Dispose()
    return "Avg diff per channel: $([Math]::Round($avgDiff / 3, 2))"
}
Write-Output "F01 Day: $(CheckSeam 'c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase01\fundos\fundo.png')"
Write-Output "F01 Night: $(CheckSeam 'c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase01\fundos\fundo_noite.png')"
Write-Output "F02 Day: $(CheckSeam 'c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase02\fundos\fundo.png')"
Write-Output "F04 Day: $(CheckSeam 'c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase04\fundos\fundo.png')"

