# FastAPI E-Commerce Backend

A production-ready FastAPI backend with JWT authentication, PostgreSQL, SQLAlchemy ORM, and Alembic migrations.

## Features

- ✅ User registration with email validation
- ✅ User login with JWT token generation (HS256)
- ✅ Password hashing with bcrypt
- ✅ JWT token verification and refresh
- ✅ Role-based access control (user, seller, admin)
- ✅ Protected routes with dependency injection
- ✅ Async/await FastAPI architecture
- ✅ PostgreSQL with SQLAlchemy 2.0 ORM
- ✅ Pydantic v2 data validation
- ✅ CORS support
- ✅ Comprehensive error handling
- ✅ Clean, modular code structure

## Project Structure

```
app/
├── api/
│   ├── dependencies.py      # Dependency injection
│   └── routes/
│       └── auth.py          # Auth routes
├── core/
│   ├── config.py            # Settings & configuration
│   └── security.py          # JWT & password utilities
├── db/
│   └── database.py          # Database setup & session
├── models/
│   └── user.py              # User SQLAlchemy model
├── schemas/
│   └── auth.py              # Pydantic schemas
├── services/
│   └── auth.py              # Business logic
├── utils/
└── main.py                  # FastAPI app entry point
```

## Requirements

### System Requirements
- Python 3.10+
- PostgreSQL 12+ (or Supabase PostgreSQL)

### Python Dependencies

All installed in the `dependencies` virtual environment:

- **FastAPI** - Web framework
- **Uvicorn** - ASGI server
- **SQLAlchemy** - ORM (v2.0)
- **Alembic** - Database migrations
- **psycopg2-binary** - PostgreSQL adapter
- **python-jose** - JWT handling
- **passlib[bcrypt]** - Password hashing
- **Pydantic** - Data validation
- **pydantic-settings** - Settings management
- **python-multipart** - Form data parsing
- **python-dotenv** - Environment variables
- **email-validator** - Email validation

## Setup Instructions

### 1. Virtual Environment

Virtual environment is already created at `dependencies/`

To activate:
```bash
# Windows PowerShell
.\dependencies\Scripts\Activate.ps1

# Windows CMD
.\dependencies\Scripts\activate.bat

# Linux/macOS
source dependencies/bin/activate
```

### 2. Environment Variables

Create `.env` file from template:
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
# PostgreSQL connection
DATABASE_URL=postgresql://user:password@localhost:5432/ecommerce_db

# JWT Configuration
SECRET_KEY=your-super-secret-key-min-32-chars-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Debug mode
DEBUG=True
```

### 3. Database Setup

#### Option A: Local PostgreSQL

```bash
# Install PostgreSQL
# Windows: https://www.postgresql.org/download/windows/
# macOS: brew install postgresql
# Linux: sudo apt-get install postgresql

# Start PostgreSQL service
# Windows: Use pgAdmin or Services
# macOS: brew services start postgresql
# Linux: sudo systemctl start postgresql

# Create database
createdb ecommerce_db

# Update DATABASE_URL in .env
DATABASE_URL=postgresql://postgres:password@localhost:5432/ecommerce_db
```

#### Option B: Supabase (Recommended)

1. Go to https://supabase.com
2. Create a new project
3. Copy connection string from Project Settings
4. Update `DATABASE_URL` in `.env`

```env
DATABASE_URL=postgresql://postgres:password@db.XXXXX.supabase.co:5432/postgres
```

### 4. Run Application

Activate virtual environment first:

```bash
# Windows
.\dependencies\Scripts\Activate.ps1

# Linux/macOS
source dependencies/bin/activate
```

Then run:

```bash
# Development mode (with reload)
python -m uvicorn app.main:app --reload

# Production mode
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Access the application:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}

Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "is_active": true,
    "is_verified": false,
    "created_at": "2024-05-11T10:00:00"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}

Response: Same as register
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <access_token>

Response:
{
  "id": "uuid",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "is_active": true,
  "is_verified": false,
  "created_at": "2024-05-11T10:00:00"
}
```

#### Refresh Token
```http
POST /api/auth/refresh
Authorization: Bearer <access_token>

Response: Same as login
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <access_token>

Response:
{
  "message": "Logged out successfully"
}
```

## Authentication Flow

1. **Register**: User sends name, email, password → returns access token
2. **Login**: User sends email, password → returns access token
3. **Protected Routes**: Include token in `Authorization: Bearer <token>` header
4. **Token Verification**: Backend verifies JWT signature and expiration
5. **Refresh**: Use existing token to get new token
6. **Logout**: Client removes token (no server-side invalidation)

## JWT Token Structure

Access token payload includes:
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "role": "user",
  "exp": 1715401234
}
```

## Role-Based Access

Three user roles with access control:

- **user** - Regular customer, can browse products, place orders
- **seller** - Can list products, manage inventory
- **admin** - Full system access, manage all users, orders, discounts

## Password Security

- Passwords are hashed using **bcrypt** algorithm
- Minimum 8 characters
- Never stored in plain text
- Verified using passlib's `verify_password()`

## Dependencies

### Core
- `fastapi` - Web framework
- `uvicorn` - ASGI server

### Database
- `sqlalchemy` - ORM for database operations
- `psycopg2-binary` - PostgreSQL driver
- `alembic` - Database migration tool

### Authentication
- `python-jose` - JWT token handling
- `passlib[bcrypt]` - Password hashing

### Validation
- `pydantic` - Data validation
- `email-validator` - Email validation
- `pydantic-settings` - Settings management

### Utilities
- `python-dotenv` - Load .env files
- `python-multipart` - Parse form data
- `CORS` middleware - Cross-origin requests

## Development Tips

### Adding New Models

1. Create model in `app/models/`
2. Import in `app/models/__init__.py`
3. Create migration with Alembic
4. Update schemas in `app/schemas/`

### Adding New Routes

1. Create route module in `app/api/routes/`
2. Use dependency injection for `db` and `current_user`
3. Include router in `app/main.py`

### Error Handling

Use HTTPException for API errors:
```python
from fastapi import HTTPException, status

raise HTTPException(
    status_code=status.HTTP_400_BAD_REQUEST,
    detail="Error message"
)
```

### Async Operations

All database operations use async/await:
```python
result = await db.execute(select(User).where(...))
user = result.scalar_one_or_none()
```

## Security Considerations

1. **SECRET_KEY**: Use strong, random key in production
2. **HTTPS**: Always use HTTPS in production
3. **CORS**: Restrict origins to known domains
4. **Token Expiration**: Set reasonable token expiration times
5. **Database Credentials**: Never commit `.env` to version control
6. **Bcrypt Cost**: Default 12 rounds (secure but slower)

## Testing

Example with curl:

```bash
# Register
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"testpass123"}'

# Login
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass123"}'

# Get current user
curl -X GET "http://localhost:8000/api/auth/me" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Troubleshooting

### Database Connection Error
- Check `DATABASE_URL` format
- Verify PostgreSQL is running
- Test connection with `psql` command
- Check username and password

### JWT Token Invalid
- Verify `SECRET_KEY` is consistent
- Check token expiration
- Ensure `Authorization` header format: `Bearer <token>`

### Module Import Error
- Ensure virtual environment is activated
- Run `pip install -r requirements.txt`
- Check Python path includes project root

### CORS Errors
- Add frontend origin to `CORS_ORIGINS` in `.env`
- Check browser console for specific origin
- Verify `allow_origins` in CORS middleware

## Production Deployment

1. Update `.env` with production values
2. Set `DEBUG=False`
3. Use strong `SECRET_KEY`
4. Use environment-specific `DATABASE_URL`
5. Deploy with production ASGI server (Gunicorn, Uvicorn cluster)
6. Use reverse proxy (Nginx, Apache)
7. Enable HTTPS with SSL/TLS
8. Monitor logs and errors
9. Regular database backups

## Next Steps

After authentication is working:

1. Add product management endpoints
2. Implement shopping cart
3. Create order management
4. Add payment integration
5. Implement WebSocket for real-time updates
6. Add email notifications
7. Create admin dashboard
8. Add search and filtering

## Contributing

1. Follow PEP 8 style guide
2. Use type hints
3. Write docstrings
4. Handle errors gracefully
5. Write tests for new features

## License

MIT

---

Built with ❤️ using FastAPI, SQLAlchemy, and PostgreSQL
