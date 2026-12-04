# Render a Remotion composition with automatic retries.
# Usage: powershell -File render.ps1 -Composition LexroAI -Out out/LexroAI-MG.mp4 [-Project D:\MMO\Remotion] [-Extra "--crf=16"]
param(
  [Parameter(Mandatory = $true)][string]$Composition,
  [Parameter(Mandatory = $true)][string]$Out,
  [string]$Project = "D:\MMO\Remotion",
  [string]$Extra = "--crf=16",
  [int]$Attempts = 3
)
$env:Path = "C:\Program Files\nodejs;" + $env:Path
Set-Location $Project
$log = Join-Path $Project "out\render.log"
New-Item -ItemType Directory -Force (Join-Path $Project "out") | Out-Null
for ($i = 1; $i -le $Attempts; $i++) {
  # cmd /c keeps stderr out of PowerShell's error stream so the exit code is honest
  cmd /c "npx remotion render $Composition $Out $Extra --log=error > `"$log`" 2>&1"
  if ($LASTEXITCODE -eq 0) {
    Write-Output "Rendered on attempt $i -> $Out"
    Get-Item (Join-Path $Project $Out) | Select-Object FullName, Length, LastWriteTime
    exit 0
  }
  Write-Output "Attempt $i failed (see $log)"
}
Get-Content $log -Tail 30
exit 1
