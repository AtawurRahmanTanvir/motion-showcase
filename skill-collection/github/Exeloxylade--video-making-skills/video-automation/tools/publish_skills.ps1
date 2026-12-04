# publish_skills.ps1 - push Branch 1 (Video Making) skills to GitHub as one repo.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File publish_skills.ps1 [-Message "what changed"]
#
# Copies every making skill (Branch 1 + GEM) from ~/.kiro/crew/skills into a fresh clone of
# Exeloxylade/video-making-skills (branch "skills"), leaving out node_modules, .git, __pycache__
# and any file over 20 MB, scans for keys/tokens, then commits and pushes the "skills" branch.
# Branch 2 (REVA) lives in its own repo: Exeloxylade/reva.
# -DryRun: stage everything and print what would change, but do not commit or push.
param([string]$Message = "Sync video making skills", [switch]$DryRun)
$ErrorActionPreference = "Continue"   # native tools (gh, git) write progress to stderr; check $LASTEXITCODE instead
$Skills = Join-Path $env:USERPROFILE ".kiro\crew\skills"
$Names = "video-automation","tscs-finance-explainer","finance-charts","map-video","animated-map","3d-explainer-video","3d-motion-video","stickman-history-video","ai-news-video","gem-3d-world"
$Repo = "Exeloxylade/video-making-skills"
$Base = if ($env:KIROCREW_SCRATCH) { $env:KIROCREW_SCRATCH } else { $env:TEMP }
$Work = Join-Path $Base "video-making-skills"

if (Test-Path $Work) { Remove-Item $Work -Recurse -Force }
$null = gh api "repos/$Repo" 2>$null
if ($LASTEXITCODE -ne 0) {
  gh repo create $Repo --public --description "Branch 1 - Video Making: code-only video skills (HyperFrames). Finance/news documentary, real-data charts, satellite maps, real footage and documents, Gemini voice, measured SFX, 3D explainers, stickman history, Shorts." | Out-Null
  New-Item -ItemType Directory -Path $Work | Out-Null
  git -C $Work init -q -b skills
  git -C $Work remote add origin "https://github.com/$Repo.git"
} else {
  git clone -q --filter=blob:none -b skills "https://github.com/$Repo.git" $Work 2>$null
  if ($LASTEXITCODE -ne 0) { New-Item -ItemType Directory -Force -Path $Work | Out-Null; git -C $Work init -q -b skills; git -C $Work remote add origin "https://github.com/$Repo.git" }
}

foreach ($n in $Names) {
  $src = Join-Path $Skills $n; $dst = Join-Path $Work $n
  if (-not (Test-Path $src)) { Write-Host "skip $n (missing)"; continue }
  if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
  robocopy $src $dst /E /XD node_modules .git __pycache__ /XF *.pyc /MAX:20000000 /NFL /NDL /NJH /NJS /NP | Out-Null
}

# never publish keys
$hits = Get-ChildItem $Work -Recurse -File | Where-Object { $_.FullName -notmatch '\\\.git\\' -and $_.Length -lt 3MB } |
  Select-String -Pattern 'AIza[0-9A-Za-z_\-]{20,}|gh[pousr]_[0-9A-Za-z]{20,}|sk-[0-9A-Za-z]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY'
if ($hits) { $hits | ForEach-Object { Write-Host "SECRET? $($_.Path):$($_.LineNumber)" }; throw "Possible secret found - not publishing." }

Copy-Item (Join-Path $PSScriptRoot "..\README.branch1.md") (Join-Path $Work "README.md") -Force
Set-Content (Join-Path $Work ".gitignore") "node_modules/`n__pycache__/`n*.pyc`nrenders/`n" -Encoding ascii

git -C $Work add -A
if ($DryRun) { git -C $Work status --short; Write-Host "dry run: nothing committed ($Work)"; exit 0 }
git -C $Work -c user.name="Exeloxylade" -c user.email="exeloxylade@users.noreply.github.com" commit -q -m $Message
if ($LASTEXITCODE -ne 0) { Write-Host "nothing changed"; exit 0 }
git -C $Work push -u origin skills
gh repo edit $Repo --default-branch skills | Out-Null
Write-Host "published https://github.com/$Repo (branch: skills)"
