$src = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\Lanita-Run"
$dst = "c:\Users\luanm\OneDrive\Área de Trabalho\Programação\LANITA_MOBILE_UNITY"

# Create directories
$dirs = @(
    "$dst\Assets\Audio\BGM",
    "$dst\Assets\Audio\SFX",
    "$dst\Assets\Fonts",
    "$dst\Assets\Materials",
    "$dst\Assets\Prefabs\Characters",
    "$dst\Assets\Prefabs\Collectables",
    "$dst\Assets\Prefabs\Obstacles",
    "$dst\Assets\Prefabs\Platforms",
    "$dst\Assets\Prefabs\UI",
    "$dst\Assets\Scenes",
    "$dst\Assets\Scripts\Core",
    "$dst\Assets\Scripts\Player",
    "$dst\Assets\Scripts\Level",
    "$dst\Assets\Scripts\Multiplayer",
    "$dst\Assets\Scripts\UI",
    "$dst\Assets\Scripts\Utils",
    "$dst\Assets\Sprites\Characters",
    "$dst\Assets\Sprites\Collectables",
    "$dst\Assets\Sprites\Obstacles",
    "$dst\Assets\Sprites\Phases",
    "$dst\Assets\Sprites\UI",
    "$dst\Packages",
    "$dst\ProjectSettings",
    "$dst\LANITA_MOBILE"
)

foreach ($d in $dirs) {
    if (!(Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
    }
}

Write-Output "Directories created."

# Copy Assets
Write-Output "Copying Sprites..."
Copy-Item -Path "$src\assets\personagens\*" -Destination "$dst\Assets\Sprites\Characters" -Recurse -Force
Copy-Item -Path "$src\assets\coletaveis\*" -Destination "$dst\Assets\Sprites\Collectables" -Recurse -Force
Copy-Item -Path "$src\assets\obstaculos\*" -Destination "$dst\Assets\Sprites\Obstacles" -Recurse -Force
Copy-Item -Path "$src\assets\fases\*" -Destination "$dst\Assets\Sprites\Phases" -Recurse -Force
Copy-Item -Path "$src\assets\interface\*" -Destination "$dst\Assets\Sprites\UI" -Recurse -Force

Write-Output "Copying Audio..."
if (Test-Path "$src\musica_menu.mp3") {
    Copy-Item -Path "$src\musica_menu.mp3" -Destination "$dst\Assets\Audio\BGM" -Force
}
if (Test-Path "$src\assets\som") {
    Copy-Item -Path "$src\assets\som\*" -Destination "$dst\Assets\Audio\SFX" -Recurse -Force
}

# Icon
if (Test-Path "$src\SuperLanitaRun.ico") {
    Copy-Item -Path "$src\SuperLanitaRun.ico" -Destination "$dst\Assets\Sprites\UI\AppIcon.ico" -Force
}

Write-Output "Assets copied successfully!"

