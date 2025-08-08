@echo off
echo Starting Slack Connect Backend...
cd /d "%~dp0\backend"
echo Current directory: %CD%
echo Starting server...
node server.js
pause
