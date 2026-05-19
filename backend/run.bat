@echo off
REM FastAPI E-Commerce Backend Startup Script for Windows

echo.
echo ====================================
echo FastAPI E-Commerce Backend
echo ====================================
echo.

REM Check if virtual environment exists
if not exist "dependencies" (
    echo Error: Virtual environment not found at dependencies/
    echo Please run: python -m venv dependencies
    pause
    exit /b 1
)

REM Activate virtual environment
call dependencies\Scripts\activate.bat

REM Check if .env file exists
if not exist ".env" (
    echo.
    echo Warning: .env file not found!
    echo Creating .env from template...
    copy .env.example .env
    echo.
    echo Please update .env with your database credentials
    echo.
)

REM Start the application
echo.
echo Starting FastAPI server...
echo.
echo API Documentation: http://localhost:8000/api/docs
echo ReDoc: http://localhost:8000/api/redoc
echo.

python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

pause
