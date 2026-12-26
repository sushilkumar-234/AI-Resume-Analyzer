$ErrorActionPreference = "Stop"

$root = "C:\Users\Sushil Singh\OneDrive\Desktop\ai-resume-analyzer"

function Test-Endpoint($url) {
    try {
        $response = Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 3
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

Write-Host "`n===== AI RESUME ANALYZER STARTUP =====" -ForegroundColor Cyan

# Backend check
if (Test-Endpoint "http://localhost:5000/api/health") {
    Write-Host "Backend already running. Reusing it." -ForegroundColor Green
} else {
    $port = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue

    if ($port) {
        Write-Host "Port 5000 occupied by another/unhealthy process." -ForegroundColor Red
        $port | Select-Object LocalAddress, LocalPort, OwningProcess
        Write-Host "Close the old backend terminal or identify the process first."
        exit 1
    }

    Write-Host "Starting backend..." -ForegroundColor Yellow
    Start-Process powershell.exe -ArgumentList '-NoExit','-Command',"Set-Location '$root\server'; npm run dev"

    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 2
        if (Test-Endpoint "http://localhost:5000/api/health") {
            $ready = $true
            break
        }
    }

    if (-not $ready) {
        Write-Host "Backend did not become healthy. Check backend terminal." -ForegroundColor Red
        exit 1
    }
}

# Frontend check
if (Test-Endpoint "http://localhost:5173") {
    Write-Host "Frontend already responding on port 5173." -ForegroundColor Green
} else {
    $port = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue

    if ($port) {
        Write-Host "Port 5173 occupied by an unresponsive process." -ForegroundColor Red
        $port | Select-Object LocalAddress, LocalPort, OwningProcess
        Write-Host "Close the old frontend terminal first."
        exit 1
    }

    Write-Host "Starting frontend..." -ForegroundColor Yellow
    Start-Process powershell.exe -ArgumentList '-NoExit','-Command',"Set-Location '$root\client'; npm run dev"

    $ready = $false
    for ($i = 0; $i -lt 20; $i++) {
        Start-Sleep -Seconds 2
        if (Test-Endpoint "http://localhost:5173") {
            $ready = $true
            break
        }
    }

    if (-not $ready) {
        Write-Host "Frontend did not become ready. Check frontend terminal." -ForegroundColor Red
        exit 1
    }
}

Write-Host "`nPROJECT READY!" -ForegroundColor Green
Write-Host "Website: http://localhost:5173"
Write-Host "Backend: http://localhost:5000/api/health"
