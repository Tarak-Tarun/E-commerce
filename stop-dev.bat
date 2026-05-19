@echo off
echo ========================================
echo Stopping E-Commerce Services
echo ========================================
echo.

docker-compose down

if %errorlevel% neq 0 (
    echo [ERROR] Failed to stop services
    pause
    exit /b 1
)

echo.
echo ========================================
echo All services stopped successfully!
echo ========================================
echo.
echo To remove volumes (database data):
echo   docker-compose down -v
echo.

pause
