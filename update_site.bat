@echo off
echo ==========================================
echo      MYSALOON - AUTO DEPLOYMENT
echo ==========================================
echo.

echo 1. Adding all changes...
git add .

echo 2. Committing changes...
set /p msg="Enter a description for this update (e.g., Changed price): "
if "%msg%"=="" set msg="Auto update"
git commit -m "%msg%"

echo 3. Pushing to GitHub...
git push

echo.
echo ==========================================
echo      DONE! Changes sent to GitHub.
echo      Hostinger should pick this up in ~2 mins.
echo ==========================================
pause
