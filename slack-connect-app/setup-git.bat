@echo off
echo 🚀 Setting up Git repository for Slack Connect App...
echo.

REM Check if Git is available
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git is not found in PATH. Please:
    echo 1. Restart this command prompt/PowerShell
    echo 2. Or add Git to your PATH environment variable
    echo 3. Or run this script from Git Bash
    pause
    exit /b 1
)

echo ✅ Git is available!
git --version

echo.
echo 📝 Git Configuration Setup
echo Please enter your information for Git commits:
set /p name="Enter your full name: "
set /p email="Enter your email address: "

echo.
echo 🔧 Configuring Git...
git config --global user.name "%name%"
git config --global user.email "%email%"

echo.
echo 📂 Initializing Git repository...
git init

echo.
echo 🌐 GitHub Repository Setup
set /p username="Enter your GitHub username: "
echo Adding remote origin: https://github.com/%username%/slack-connect-app.git
git remote add origin https://github.com/%username%/slack-connect-app.git

echo.
echo 📦 Adding all files to Git...
git add .

echo.
echo 💾 Creating initial commit...
git commit -m "Initial commit: Complete Slack Connect App with OAuth, scheduling, and management features"

echo.
echo 🚀 Pushing to GitHub...
git branch -M main
git push -u origin main

echo.
echo ✅ Repository setup complete!
echo.
echo 🎉 Your Slack Connect App is now available at:
echo https://github.com/%username%/slack-connect-app
echo.
echo 📋 What's included in your repository:
echo - Complete TypeScript backend with OAuth integration
echo - React TypeScript frontend with modern UI
echo - Comprehensive README with setup instructions
echo - Architectural documentation with diagrams
echo - Challenges and learnings section
echo - Security best practices
echo - API documentation
echo.

pause
