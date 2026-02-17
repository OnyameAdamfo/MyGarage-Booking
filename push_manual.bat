@echo off
cd /d "c:\Users\kfrem\OneDrive\Unified_Dev_Workstation\my-garage"
echo Pushing to GitHub...
git remote remove origin
git remote add origin https://github.com/kfrem/MyGarage-Booking.git
git push origin main
echo.
echo Process Complete. If there are errors above, please read them.
pause
