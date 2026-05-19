#!/bin/bash
# FastAPI E-Commerce Backend Startup Script for Linux/macOS

echo ""
echo "===================================="
echo "FastAPI E-Commerce Backend"
echo "===================================="
echo ""

# Check if virtual environment exists
if [ ! -d "dependencies" ]; then
    echo "Error: Virtual environment not found at dependencies/"
    echo "Please run: python3 -m venv dependencies"
    exit 1
fi

# Activate virtual environment
source dependencies/bin/activate

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo ""
    echo "Warning: .env file not found!"
    echo "Creating .env from template..."
    cp .env.example .env
    echo ""
    echo "Please update .env with your database credentials"
    echo ""
fi

# Start the application
echo ""
echo "Starting FastAPI server..."
echo ""
echo "API Documentation: http://localhost:8000/api/docs"
echo "ReDoc: http://localhost:8000/api/redoc"
echo ""

python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
