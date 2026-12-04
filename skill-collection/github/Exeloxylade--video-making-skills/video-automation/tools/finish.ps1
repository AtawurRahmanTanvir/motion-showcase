# finish.ps1 - one command from finished index.html to a checked, rendered, measured video.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File finish.ps1 -Project <dir> [-Name film] [-At "1,5,9"] [-NoRender] [-Quality looks|delivery]
# Prints: check findings (no info, no nested_structure hints), snapshot contact-sheet paths, render stats,
# share-copy size, loudness. Exit 1 if check has errors.
param(
  [Parameter(Mandatory = $true)][string]$Project,
  [string]$Name = "",
  [string]$At = "",
  [switch]$NoRender,
  [string]$Quality = "looks"
)
$ErrorActionPreference = "Continue"
$Project = (Resolve-Path $Project).Path
if (-not $Name) { $Name = Split-Path $Project -Leaf }
Set-Location $Project
$HF = @("-y", "hyperframes@0.8.222")

Write-Host "== check"
$raw = & npx.cmd @HF check --json 2>$null | Out-String
try { $o = $raw | ConvertFrom-Json } catch { Write-Host $raw; exit 1 }
$errs = 0
foreach ($k in 'lint', 'runtime', 'layout', 'contrast', 'craft', 'audio', 'motion') {
  $x = $o.$k
  if (-not $x) { continue }
  $errs += [int]$x.errorCount
  $x.findings | Where-Object { $_.severity -ne 'info' -and $_.code -ne 'nested_structure_needs_subcomposition' } | ForEach-Object {
    $m = $_.message; if ($m.Length -gt 170) { $m = $m.Substring(0, 170) }
    Write-Host ("  {0} [{1}] {2} @{3}: {4}" -f $k, $_.severity, $_.code, $_.time, $m)
  }
}
Write-Host "  ok=$($o.ok) errors=$errs"

if (-not $At) {
  $dur = [double]((Select-String -Path index.html -Pattern 'data-composition-id="main"[^>]*data-duration="([\d.]+)"' | Select-Object -First 1).Matches[0].Groups[1].Value)
  if (-not $dur) { $dur = 30 }
  $n = [Math]::Min(18, [Math]::Max(6, [int]($dur / 3.5)))
  $At = ((1..$n) | ForEach-Object { [Math]::Round(($dur - 0.4) * ($_ - 0.5) / $n, 2) }) -join ","
}
Write-Host "== snapshot at $At"
& npx.cmd @HF snapshot --at $At 2>&1 | Select-String 'contact-sheet' | ForEach-Object { Write-Host ("  " + $_.Line.Trim()) }

if ($NoRender) { exit [int]($errs -gt 0) }
Write-Host "== render"
New-Item -ItemType Directory -Force renders | Out-Null
& npx.cmd @HF render -q $Quality -o "renders/$Name.mp4" 2>&1 | Select-String 'video ·|rror' | ForEach-Object { Write-Host ("  " + $_.Line.Trim()) }
& ffmpeg -y -loglevel error -i "renders/$Name.mp4" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "renders/$Name-share.mp4"
$mb = [Math]::Round((Get-Item "renders/$Name-share.mp4").Length / 1MB, 1)
$a = (& npx.cmd @HF audio "renders/$Name-share.mp4" --json 2>$null | Out-String) | ConvertFrom-Json
$l = $a.items[0].loudness
Write-Host "  share: $Project\renders\$Name-share.mp4 ($mb MB)"
Write-Host "  audio: $($l.lufsIntegrated) LUFS, true peak $($l.truePeakDb) dB, clipping $($l.clipping.count)  (aim -16..-14, <= -1)"
exit [int]($errs -gt 0)
