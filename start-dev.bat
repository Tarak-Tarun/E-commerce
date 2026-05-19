@echo off
echo ========================================
echo E-Commerce Development Environment
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

echo [INFO] Docker is running
echo.

REM Check if backend .env file exists
if not exist backend\.env (
    echo [INFO] Creating backend\.env file from backend\.env.example...
    copy backend\.env.example backend\.env
    echo [WARNING] Please edit backend\.env file with your configuration
    echo [WARNING] At minimum, change:
    echo   - POSTGRES_PASSWORD
    echo   - SECRET_KEY
    echo.
    pause
)

echo [INFO] Starting services with Docker Compose...
echo.

docker-compose up -d

if %errorlevel% neq 0 (
    echo [ERROR] Failed to start services
    pause
    exit /b 1
)

echo.
echo ========================================
echo Services Started Successfully!
echo ========================================
echo.
echo Frontend:        http://localhost
echo Backend API:     http://localhost:8000
echo API Docs:        http://localhost:8000/api/docs
echo Health Check:    http://localhost:8000/health
echo Flower Monitor:  http://localhost:5555
echo.
echo To view logs:    docker-compose logs -f
echo To stop:         docker-compose down
echo.
echo ========================================

pause
