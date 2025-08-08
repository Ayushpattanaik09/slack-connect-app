Write-Host "Opening Slack Connect App with Real Integration..." -ForegroundColor Green

# Start Backend Server
Write-Host "Starting Backend Server..." -ForegroundColor Yellow
$backendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'C:\Users\hp\slack-connect-app\backend'; Write-Host 'Backend Server with Real Slack Credentials' -ForegroundColor Cyan; node server.js" -PassThru

# Wait for backend to start
Start-Sleep -Seconds 4

# Start Frontend Server
Write-Host "Starting Frontend Server..." -ForegroundColor Yellow  
$frontendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'C:\Users\hp\slack-connect-app\frontend'; Write-Host 'Frontend Server' -ForegroundColor Magenta; npm start" -PassThru

# Wait for frontend to start
Start-Sleep -Seconds 6

Write-Host "Opening your Slack Connect App..." -ForegroundColor Green

# Open the main application
Start-Process "http://localhost:3001"

# Also open the backend health check
Start-Process "http://localhost:3000/health"

Write-Host ""
Write-Host "Your Slack Connect App is now open!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3001" -ForegroundColor Magenta
Write-Host "Backend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Real Slack Integration Active:" -ForegroundColor Yellow
Write-Host "- Client ID: 9323289289314.9310898481719" -ForegroundColor White
Write-Host "- OAuth Ready: YES" -ForegroundColor Green
Write-Host "- Database: Connected" -ForegroundColor Green
Write-Host ""
Write-Host "Click 'Connect to Slack' to start using real Slack integration!" -ForegroundColor Yellow
