Write-Host "Starting Slack Connect App..." -ForegroundColor Green

# Start Backend Server
Write-Host "Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'C:\Users\hp\slack-connect-app\backend'; Write-Host 'Backend Server Starting...' -ForegroundColor Cyan; node server.js"

# Wait for backend to initialize
Start-Sleep -Seconds 3

# Start Frontend Server  
Write-Host "Starting Frontend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'C:\Users\hp\slack-connect-app\frontend'; Write-Host 'Frontend Server Starting...' -ForegroundColor Magenta; npm start"

Write-Host ""
Write-Host "Slack Connect App is starting!" -ForegroundColor Green
Write-Host "📊 Backend: http://localhost:3000" -ForegroundColor Cyan  
Write-Host "🌐 Frontend: http://localhost:3001" -ForegroundColor Magenta
Write-Host ""
Write-Host "Opening browser windows..." -ForegroundColor White

# Open browser windows
Start-Sleep -Seconds 2
Start-Process "http://localhost:3000/health"
Start-Process "http://localhost:3001"

Write-Host "App started successfully!" -ForegroundColor Green
