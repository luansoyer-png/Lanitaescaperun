$csPath = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\diversos\generate_backgrounds.cs"
$code = Get-Content $csPath -Raw

Add-Type -TypeDefinition $code -ReferencedAssemblies "System.Drawing.dll"

$baseDir = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases"
[LanitaRun.Backgrounds.Generator]::GenerateAll($baseDir)
Write-Output "Generation Finished!"

