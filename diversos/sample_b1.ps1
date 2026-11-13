Add-Type -AssemblyName System.Drawing
$b1 = [System.Drawing.Bitmap]::FromFile("c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase01\fundos\fundo.png")
Write-Output "Fase01: $($b1.Width)x$($b1.Height)"
# sample a horizontal slice across y=500
$colors = @()
for ($x = 0; $x -lt $b1.Width; $x += 200) {
    $c = $b1.GetPixel($x, 500)
    $colors += "$($x): R=$($c.R) G=$($c.G) B=$($c.B)"
}
Write-Output "Y=500 sample: $($colors -join '; ')"
$b1.Dispose()
