param([string]$SkillsDir)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
if (!$SkillsDir) {
    $homeDir = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
    $SkillsDir = Join-Path $homeDir 'skills/personal'
}
$names = Get-Content -LiteralPath "$PSScriptRoot/skills.txt"
$null = New-Item -ItemType Directory -Path $SkillsDir -Force
$conflicts = 0
foreach ($name in $names) {
    if ($name -notmatch '^[a-z0-9-]+$') { throw "Invalid name $name" }
    $src = Join-Path $repo $name
    $dst = Join-Path $SkillsDir $name
    if (!(Test-Path -LiteralPath "$src/SKILL.md" -PathType Leaf)) { throw "Incomplete $src" }
    $item = Get-Item -LiteralPath $dst -Force -ErrorAction SilentlyContinue
    if ($item) {
        if ($item.LinkType -eq 'Junction' -and $item.Target -eq $src) { continue }
        Write-Warning "Skipped existing path $dst"
        $conflicts++
        continue
    }
    $null = New-Item -ItemType Junction -Path $dst -Target $src
    Write-Output "Linked $dst"
}
if ($conflicts) { throw "Skipped $conflicts conflicting paths" }
