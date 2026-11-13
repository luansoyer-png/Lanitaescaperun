Add-Type -AssemblyName System.Drawing
$f1 = [System.Drawing.Bitmap]::FromFile("c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase01\fundos\fundo.png")
Write-Output "Fase 1 size: $($f1.Width) x $($f1.Height)"
$f1TopLeft = $f1.GetPixel(0, 0)
$f1TopRight = $f1.GetPixel($f1.Width - 1, 0)
$f1MidLeft = $f1.GetPixel(0, [int]($f1.Height / 2))
$f1MidRight = $f1.GetPixel($f1.Width - 1, [int]($f1.Height / 2))
$f1BottomLeft = $f1.GetPixel(0, $f1.Height - 1)
$f1BottomRight = $f1.GetPixel($f1.Width - 1, $f1.Height - 1)
Write-Output "F1 Top: Left=$f1TopLeft Right=$f1TopRight"
Write-Output "F1 Mid: Left=$f1MidLeft Right=$f1MidRight"
Write-Output "F1 Bot: Left=$f1BottomLeft Right=$f1BottomRight"
$f1.Dispose()

$f2 = [System.Drawing.Bitmap]::FromFile("c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase02\fundos\fundo.png")
Write-Output "Fase 2 size: $($f2.Width) x $($f2.Height)"
$f2.Dispose()

