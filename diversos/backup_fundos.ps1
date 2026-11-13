$backupDir = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\backup\fundos_fase04_10"
if (!(Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}
for ($i = 4; $i -le 10; $i++) {
    $f = "fase{0:D2}" -f $i
    $src = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\$f\fundos"
    $dst = Join-Path $backupDir $f
    if (!(Test-Path $dst)) {
        New-Item -ItemType Directory -Path $dst -Force | Out-Null
    }
    Copy-Item -Path "$src\*" -Destination $dst -Force
    Write-Output "Backed up $f fundos to $dst"
}

