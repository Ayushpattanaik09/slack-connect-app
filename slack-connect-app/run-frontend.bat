@echo off
echo Starting Slack Connect Frontend...
cd /d "%~dp0\frontend"
echo Current directory: %CD%
echo Starting React app...
npm start
pause
