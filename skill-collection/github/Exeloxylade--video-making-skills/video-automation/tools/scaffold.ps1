# scaffold.ps1 - new video project from a format template.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File scaffold.ps1 -Format stickman|3d|news|blank2d -Name <folder>
# Creates C:\Users\Ahmad\.kiro\crew\workspace\videos\<Name>\ with lib\ (shared runtimes), assets\,
# hyperframes project files, and the format's template index.html + script.json to edit.
param(
  [Parameter(Mandatory = $true)][ValidateSet("stickman", "3d", "news", "blank2d")][string]$Format,
  [Parameter(Mandatory = $true)][string]$Name
)
$skills = "C:\Users\Ahmad\.kiro\crew\skills"
$tools = "$skills\video-automation\tools"
$dst = "C:\Users\Ahmad\.kiro\crew\workspace\videos\$Name"
if (Test-Path "$dst\index.html") { Write-Host "exists: $dst (not overwriting)"; exit 1 }
New-Item -ItemType Directory -Force "$dst\lib", "$dst\assets", "$dst\renders" | Out-Null
Copy-Item "$tools\world.js", "$tools\stick.js" "$dst\lib\" -Force
foreach ($f in 'hyperframes.json', 'meta.json', 'package.json') { Copy-Item "$skills\video-automation\project-files\$f" "$dst\$f" -Force }
$tpl = @{ stickman = "$skills\stickman-history-video\template"; "3d" = "$skills\3d-explainer-video\templates"; news = "$skills\ai-news-video\templates"; blank2d = "$skills\video-automation\template2d" }[$Format]
if (Test-Path $tpl) { Get-ChildItem $tpl -File | Where-Object { $_.Name -notin 'hyperframes.json', 'package.json', 'meta.json' } | Copy-Item -Destination $dst -Force }
# a format's own runtime helpers (e.g. 3d-explainer-video\tools\explain3d.js) go to lib\ too
if ((Test-Path "$dst\script.example.json") -and -not (Test-Path "$dst\script.json")) { Move-Item "$dst\script.example.json" "$dst\script.json" -Force }
$own = Join-Path (Split-Path $tpl -Parent) "tools"
if (Test-Path $own) { Get-ChildItem $own -Filter *.js -File | Copy-Item -Destination "$dst\lib\" -Force }
Write-Host "created $dst from $Format"
Write-Host "next: edit script.json -> python $tools\tts.py $dst\script.json --out $dst\assets -> edit index.html -> finish.ps1 -Project $dst"
