@echo off
echo Starting Slack Connect App...

echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && echo Backend Server Starting... && node server.js"

echo Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0frontend && echo Frontend Server Starting... && npm start"

echo Waiting for frontend to start...
timeout /t 3 /nobreak >nul

echo Opening browser windows...
start http://localhost:3000/health
start http://localhost:3001

echo.
echo Slack Connect App is starting!
echo Backend: http://localhost:3000
echo Frontend: http://localhost:3001
echo.
echo Both servers are running in separate windows.
echo Close the command windows to stop the servers.
pause
