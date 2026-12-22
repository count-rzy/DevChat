[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$workspace = Split-Path $PSScriptRoot -Parent
$statePath = Join-Path $workspace '.devchat-local\servers.json'
if (!(Test-Path -LiteralPath $statePath)) { Write-Host 'No launcher-managed servers recorded.'; return }
$state = Get-Content -Raw -Encoding UTF8 -LiteralPath $statePath | ConvertFrom-Json
if ($state.workspace -ne $workspace) { throw 'Server receipt belongs to a different workspace.' }
foreach ($record in $state.processes) {
    $process = Get-Process -Id $record.id -ErrorAction SilentlyContinue
    if (!$process) { continue }
    if ($process.StartTime.ToUniversalTime().Ticks -ne ([datetime]$record.started).ToUniversalTime().Ticks) { throw 'PID was reused; refusing to stop it.' }
    $details = Get-CimInstance Win32_Process -Filter "ProcessId=$($record.id)"
    if (!$details.CommandLine -or !$details.CommandLine.Contains($workspace) -or $process.ProcessName -notin @('python', 'node')) { throw 'Process identity mismatch; refusing to stop it.' }
    & taskkill.exe /PID $record.id /T /F | Out-Null
    if ($LASTEXITCODE) { throw "Could not stop process $($record.id)." }
}
Remove-Item -LiteralPath $statePath
Write-Host 'DevChat application servers stopped. PostgreSQL and other processes were left running.'
