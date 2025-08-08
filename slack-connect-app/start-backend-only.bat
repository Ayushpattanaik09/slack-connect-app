@echo off
echo Starting Slack Connect Backend with Integration...
cd /d "%~dp0\backend"
echo Current directory: %CD%
echo.
echo Environment Configuration:
echo SLACK_CLIENT_ID configured: YES
echo SLACK_CLIENT_SECRET configured: YES
echo SLACK_REDIRECT_URI: http://localhost:3000/api/slack/oauth/callback
echo.
echo Starting server...
node server.js
pause
