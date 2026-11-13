Add-Type -AssemblyName System.Drawing
$f1 = [System.Drawing.Bitmap]::FromFile("c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\fase01\fundos\fundo.png")
Write-Output "F1 format: $($f1.PixelFormat), raw: $($f1.RawFormat.Guid)"
# Let's save a thumbnail 400x200 to inspect
$thumb = new-object System.Drawing.Bitmap 400, 200
$g = [System.Drawing.Graphics]::FromImage($thumb)
$g.DrawImage($f1, 0, 0, 400, 200)
$g.Dispose()
$thumbPath = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\diversos\f1_thumb.png"
$thumb.Save($thumbPath, [System.Drawing.Imaging.ImageFormat]::Png)
$thumb.Dispose()
$f1.Dispose()
Write-Output "Saved thumbnail to $thumbPath"

