@echo off
REM Slack Connect App Startup Script for Windows

echo 🚀 Starting Slack Connect App...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16 or higher.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm.
    pause
    exit /b 1
)

echo ✅ Node.js and npm are installed

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
if not exist "node_modules" (
    npm install
)

REM Check if .env file exists
if not exist ".env" (
    echo ⚠️  .env file not found. Creating from template...
    copy .env.example .env
    echo 📝 Please edit backend\.env with your Slack credentials before continuing.
    echo    Required: SLACK_CLIENT_ID and SLACK_CLIENT_SECRET
    pause
)

REM Build backend
echo 🔨 Building backend...
npm run build

REM Start backend
echo 🚀 Starting backend server...
start "Backend Server" cmd /k "npm start"

REM Wait for backend to start
timeout /t 3 /nobreak >nul

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd ..\frontend
if not exist "node_modules" (
    npm install
)

REM Start frontend
echo 🚀 Starting frontend server...
start "Frontend Server" cmd /k "npm start"

echo.
echo 🎉 Slack Connect App is starting!
echo 📊 Backend: http://localhost:3000
echo 🌐 Frontend: http://localhost:3001
echo 📋 Health Check: http://localhost:3000/health
echo.
echo Both servers are running in separate windows.
echo Close the command windows to stop the servers.
pause
