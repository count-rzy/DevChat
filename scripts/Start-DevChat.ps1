[CmdletBinding()]
param([switch]$Restart)
$ErrorActionPreference = 'Stop'
$workspace = Split-Path $PSScriptRoot -Parent
$python = Join-Path $workspace 'backend\.venv\Scripts\python.exe'
$runtime = Join-Path $workspace '.devchat-local'
$statePath = Join-Path $runtime 'servers.json'
if ($Restart) { & "$PSScriptRoot\Stop-DevChat.ps1" }
foreach ($port in @(8000, 3000)) {
    if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
        throw "Port $port is occupied. Use Stop-DevChat for processes started by this launcher; other processes must be handled by their owner."
    }
}
if (!(Test-Path -LiteralPath $python)) { throw 'Missing backend/.venv. Install the existing pinned environment first.' }
$env:DJANGO_ENV = 'development'
$env:DJANGO_LOAD_DOTENV = 'true'
$env:DJANGO_SETTINGS_MODULE = 'config.settings'
$env:NEXT_TELEMETRY_DISABLED = '1'
# Equivalent to activating the venv, without modifying the shell execution policy.
$env:VIRTUAL_ENV = Join-Path $workspace 'backend\.venv'
$env:PATH = "$(Join-Path $env:VIRTUAL_ENV 'Scripts');$env:PATH"
& $python "$workspace\backend\manage.py" check
if ($LASTEXITCODE) { throw 'Django check failed.' }
& $python "$workspace\backend\manage.py" migrate --check
if ($LASTEXITCODE) { throw 'Pending migrations or database unavailable; nothing applied.' }
New-Item -ItemType Directory -Force -Path $runtime | Out-Null
$started = @()
try {
    $backend = Start-Process -FilePath $python -ArgumentList @("`"$workspace\backend\manage.py`"", 'runserver', '127.0.0.1:8000', '--noreload') -WorkingDirectory "$workspace\backend" -WindowStyle Hidden -RedirectStandardOutput "$runtime\backend.out.log" -RedirectStandardError "$runtime\backend.err.log" -PassThru
    $started += $backend
    $frontend = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList @("`"$workspace\frontend\node_modules\next\dist\bin\next`"", 'dev', '--hostname', '127.0.0.1', '--port', '3000') -WorkingDirectory "$workspace\frontend" -WindowStyle Hidden -RedirectStandardOutput "$runtime\frontend.out.log" -RedirectStandardError "$runtime\frontend.err.log" -PassThru
    $started += $frontend
    $records = @($started | ForEach-Object { @{ id = $_.Id; started = $_.StartTime.ToUniversalTime().ToString('o') } })
    @{ workspace = $workspace; processes = $records } | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 -LiteralPath $statePath
    foreach ($url in @('http://localhost:8000/api/health/', 'http://localhost:3000/')) {
        $ready = $false
        for ($attempt = 0; $attempt -lt 60; $attempt++) {
            foreach ($process in $started) { if ($process.HasExited) { throw "Server exited; inspect $runtime logs." } }
            try { $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 3; if ($response.StatusCode -eq 200) { $ready = $true; break } } catch { Start-Sleep -Milliseconds 500 }
        }
        if (!$ready) { throw "Readiness timeout: $url" }
    }
    Write-Host 'DevChat ready: http://localhost:3000 | http://localhost:8000/admin/'
    Write-Host 'Use localhost consistently: 127.0.0.1 has a separate cookie jar. Stop with scripts/Stop-DevChat.ps1.'
} catch {
    if (Test-Path -LiteralPath $statePath) { & "$PSScriptRoot\Stop-DevChat.ps1" }
    else {
        foreach ($process in $started) {
            if (!$process.HasExited) { & taskkill.exe /PID $process.Id /T /F | Out-Null }
        }
    }
    throw
}
