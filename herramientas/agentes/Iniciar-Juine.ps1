<#
  Lanza Junie en la raiz de Granja y le entrega una tarea.

  Uso:
    .\Iniciar-Juine.ps1 -Carril 1
    .\Iniciar-Juine.ps1 -Tarea "Revisa el guardado"
    .\Iniciar-Juine.ps1 -Preguntar
    .\Iniciar-Juine.ps1 -Carril 1 -Headless
    .\Iniciar-Juine.ps1 -Carril 1 -SoloMostrar

  -Carril      1..6: Junie lee PROPUESTAS_JUEGO.md y toma la primera tarea
               Disponible de ese carril.
  -Tarea       Texto libre para una tarea concreta.
  -Preguntar   Pide la tarea por consola antes de abrir Junie.
  -Headless    Ejecuta sin interfaz e imprime el resultado en esta consola.
  -SoloMostrar Muestra la raiz y el comando sin ejecutar nada.
  -EnEstaVentana  Uso interno: no abre otra ventana.
#>
[CmdletBinding()]
param(
    [ValidateRange(0, 6)][int]$Carril = 0,
    [string]$Tarea = '',
    [switch]$Preguntar,
    [switch]$Headless,
    [switch]$SoloMostrar,
    [switch]$EnEstaVentana
)

$ErrorActionPreference = 'Stop'
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path

# Sin tarea explicita y sin -EnEstaVentana: abrir una ventana nueva.
if (-not $EnEstaVentana -and -not $Headless -and -not $SoloMostrar -and
    -not $Tarea -and -not $Preguntar) {
    if ($Carril -lt 1) {
        throw 'Indica -Carril 1..6, -Tarea "texto" o -Preguntar.'
    }
    $argumentos = @(
        '-NoExit', '-NoProfile', '-ExecutionPolicy', 'Bypass',
        '-File', $PSCommandPath, '-EnEstaVentana', '-Carril', "$Carril"
    )
    Start-Process powershell -WorkingDirectory $raiz -ArgumentList $argumentos
    exit 0
}

if ($Preguntar) {
    $Tarea = Read-Host 'Tarea para Junie'
}

if (-not $Tarea) {
    if ($Carril -lt 1) {
        throw 'Indica -Carril 1..6, -Tarea "texto" o -Preguntar.'
    }
    $Tarea = @"
Trabaja en Granja, carril $Carril. Lee PROPUESTAS_JUEGO.md y la skill tablero-granja.
Toma la primera propuesta Disponible de tu carril, ponla En curso con tu alias,
implementala y deja node --check y la suite completa en verde.
Cierrala con Resultado, Verificacion e Informe en docs/agentes/.
No tomes tareas de otros carriles. No hagas commit ni push.
"@
}

if ($SoloMostrar) {
    "Raiz:    $raiz"
    "Comando: junie --trust-project --prompt `"$Tarea`""
    exit 0
}

if (-not (Get-Command junie -ErrorAction SilentlyContinue)) {
    throw 'junie no esta en PATH. Abre una consola nueva o revisa la instalacion.'
}

Set-Location $raiz
if ($Headless) {
    junie --trust-project --task $Tarea --act-as-interactive
} else {
    # --brave: los agentes no se detienen pidiendo aprobacion en cada comando.
    $env:JUNIE_PROMPT = $Tarea
    junie --trust-project --brave
}
