$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$server = Join-Path $root "server"
$client = Join-Path $root "client"

function Test-Port($port) {
    return [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

if (Test-Port 5000) {
    Write-Host "Backend already running on port 5000." -ForegroundColor Yellow
} else {
    Start-Process powershell.exe -ArgumentList @(
        "-NoExit", "-Command",
        "Set-Location -LiteralPath '$server'; npm.cmd run dev"
    )
}

if (Test-Port 5173) {
    Write-Host "Frontend already running on port 5173." -ForegroundColor Yellow
} else {
    Start-Process powershell.exe -ArgumentList @(
        "-NoExit", "-Command",
        "Set-Location -LiteralPath '$client'; npm.cmd run dev"
    )
}

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"

Write-Host "ResumeAI startup check completed." -ForegroundColor Green
