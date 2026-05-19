# FastAPI Backend - Quick Start Guide

## Prerequisites

- Python 3.10+
- PostgreSQL 12+ (local or Supabase)
- Virtual environment created (`dependencies/`)
- All dependencies installed

## Quick Setup (First Time)

### 1. Activate Virtual Environment

**Windows (PowerShell):**
```powershell
.\dependencies\Scripts\Activate.ps1
```

**Windows (CMD):**
```cmd
.\dependencies\Scripts\activate.bat
```

**Linux/macOS:**
```bash
source dependencies/bin/activate
```

### 2. Configure Database

**Option A: Local PostgreSQL**
```bash
# Create database
createdb ecommerce_db

# Update .env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/ecommerce_db
```

**Option B: Supabase**
1. Create project at https://supabase.com
2. Copy connection string
3. Update .env: `DATABASE_URL=postgresql://postgres:password@host:5432/postgres`

### 3. Start Application

**Using run script (Windows):**
```powershell
.\run.bat
```

**Using run script (Linux/macOS):**
```bash
chmod +x run.sh
./run.sh
```

**Manual start:**
```bash
python -m uvicorn app.main:app --reload
```

### 4. Access Application

- **API**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc
- **Health Check**: http://localhost:8000/health

## Testing Authentication Endpoints

### 1. Register User

**Request:**
```bash
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "is_active": true,
    "is_verified": false,
    "created_at": "2024-05-11T10:00:00Z"
  }
}
```

### 2. Login

**Request:**
```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

**Response:** Same as register

### 3. Get Current User (Protected)

**Request:**
```bash
curl -X GET "http://localhost:8000/api/auth/me" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "is_active": true,
  "is_verified": false,
  "created_at": "2024-05-11T10:00:00Z"
}
```

### 4. Refresh Token

**Request:**
```bash
curl -X POST "http://localhost:8000/api/auth/refresh" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

**Response:** Same as login with new token

### 5. Logout

**Request:**
```bash
curl -X POST "http://localhost:8000/api/auth/logout" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

## Using Postman

1. Import in Postman or use Thunder Client
2. Set base URL: `http://localhost:8000/api`
3. Use tabs for each endpoint
4. For protected routes, add Authorization header:
   - Type: Bearer Token
   - Token: Paste your access_token

## Environment Variables

**`.env` file structure:**
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/ecommerce_db

# JWT
SECRET_KEY=your-super-secret-key-min-32-characters-for-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Debug
DEBUG=True
```

## Common Issues

### Issue: Database Connection Error
**Solution:**
1. Check PostgreSQL is running: `psql --version`
2. Verify DATABASE_URL format
3. Test connection: `psql postgresql://user:password@localhost:5432/ecommerce_db`

### Issue: Module Not Found
**Solution:**
1. Activate virtual environment: `.\dependencies\Scripts\Activate.ps1`
2. Reinstall dependencies: `pip install -r requirements.txt`

### Issue: Port 8000 Already in Use
**Solution:**
```bash
# Use different port
python -m uvicorn app.main:app --reload --port 8001
```

### Issue: CORS Errors
**Solution:**
1. Add frontend URL to CORS_ORIGINS in `.env`
2. Example: `CORS_ORIGINS=http://localhost:3000,http://localhost:5173`

## Project Structure Reference

```
backend/
├── app/
│   ├── api/
│   │   ├── dependencies.py    # Auth dependencies
│   │   └── routes/
│   │       └── auth.py        # Auth endpoints
│   ├── core/
│   │   ├── config.py          # Settings
│   │   └── security.py        # JWT & Password
│   ├── db/
│   │   └── database.py        # Database setup
│   ├── models/
│   │   └── user.py            # User model
│   ├── schemas/
│   │   └── auth.py            # Pydantic schemas
│   ├── services/
│   │   └── auth.py            # Business logic
│   └── main.py                # FastAPI app
├── .env                       # Environment variables
├── requirements.txt           # Dependencies
├── run.bat                    # Windows startup
├── run.sh                     # Linux/macOS startup
└── README.md                  # Full documentation
```

## What Works

✅ User registration with email validation
✅ User login with JWT token
✅ Password hashing with bcrypt
✅ Token verification and refresh
✅ Protected routes
✅ Role-based access control
✅ Database initialization
✅ CORS support
✅ Comprehensive error handling

## What's Next

After authentication is working:
1. Add product management
2. Implement shopping cart
3. Create order system
4. Add discount management
5. Implement WebSocket for real-time updates
6. Add email notifications
7. Create admin dashboard
8. Add search and filtering

## Troubleshooting Commands

```bash
# Activate environment
.\dependencies\Scripts\Activate.ps1

# Check installed packages
pip list

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Check Python version
python --version

# Check database connection
psql $DATABASE_URL

# Run with verbose output
python -m uvicorn app.main:app --reload --log-level debug

# Kill process using port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

## Support

For issues:
1. Check logs in terminal
2. Verify .env configuration
3. Test database connection
4. Check if port 8000 is available
5. Review error messages in API response

Enjoy building with FastAPI! 🚀
