for ($i = 1; $i -le 3; $i++) {
    $f = "fase{0:D2}" -f $i
    Get-ChildItem "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run\assets\fases\$f\fundos" | Select-Object Name, Length, LastWriteTime
}

