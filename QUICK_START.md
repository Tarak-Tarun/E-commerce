# Quick Start Guide

Get your E-Commerce application up and running in minutes!

## 🚀 Fastest Way to Start (Docker)

### Prerequisites
- Docker Desktop installed and running
- Git (optional, for cloning)

### Steps

1. **Navigate to project directory**
```bash
cd E-COMMERCE
```

2. **Configure environment (first time only)**
```bash
# Windows
copy .env.example .env

# Edit .env and set at minimum:
# - POSTGRES_PASSWORD (change from default)
# - SECRET_KEY (generate a strong random key)
```

3. **Start everything**
```bash
# Windows - Double click
start-dev.bat

# Or manually
docker-compose up -d
```

4. **Wait for services to start** (30-60 seconds)

5. **Access the application**
- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/api/docs
- **Task Monitor**: http://localhost:5555

That's it! 🎉

## 📝 First Steps

### 1. Create an Admin User

Open API docs: http://localhost:8000/api/docs

1. Click on `POST /api/auth/register`
2. Click "Try it out"
3. Enter:
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "Admin123!"
}
```
4. Click "Execute"
5. Copy the `access_token` from the response

### 2. Update User Role to Admin

1. Get your user ID from the register response
2. Use the token to authenticate (click "Authorize" button, enter: `Bearer <your-token>`)
3. Call `PUT /api/admin/users/{user_id}/role` with:
```json
{
  "role": "admin"
}
```

### 3. Create Categories

1. Go to `POST /api/categories`
2. Create some categories:
```json
{
  "name": "Electronics",
  "description": "Electronic devices and accessories"
}
```

### 4. Create Products

1. Go to `POST /api/products`
2. Create products:
```json
{
  "name": "Laptop",
  "description": "High-performance laptop",
  "price": 999.99,
  "stock": 50,
  "category_id": "<category-id-from-step-3>"
}
```

### 5. Test the Frontend

1. Open http://localhost in your browser
2. Register a new user account
3. Browse products
4. Add items to cart
5. Place an order

## 🛠️ Development Mode (Without Docker)

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+
- Redis 7+

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure
copy .env.example .env
# Edit .env with your database and Redis URLs

# Run migrations
alembic upgrade head

# Start backend
uvicorn app.main:app --reload
```

### Start Celery (New Terminal)

```bash
cd backend
venv\Scripts\activate
celery -A app.tasks.celery_app worker --pool=eventlet --loglevel=info
```

### Frontend Setup (New Terminal)

```bash
cd frontend

# Install dependencies
npm install

# Configure
copy .env.example .env
# Edit if needed

# Start frontend
npm run dev
```

Access at: http://localhost:5173

## 🔧 Common Commands

### Docker

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart a service
docker-compose restart backend

# Rebuild after code changes
docker-compose up -d --build
```

### Database

```bash
# Run migrations
docker-compose exec backend alembic upgrade head

# Create new migration
docker-compose exec backend alembic revision --autogenerate -m "description"

# Connect to database
docker-compose exec postgres psql -U postgres -d ecommerce_db
```

### Monitoring

```bash
# View all logs
docker-compose logs -f

# View specific service
docker-compose logs -f backend

# Check service status
docker-compose ps

# Check resource usage
docker stats
```

## 📚 Next Steps

1. **Read the Documentation**
   - [README.md](README.md) - Full project overview
   - [API_TESTING.md](API_TESTING.md) - Test all endpoints
   - [DEVELOPMENT.md](DEVELOPMENT.md) - Development guide

2. **Explore the API**
   - Open http://localhost:8000/api/docs
   - Try different endpoints
   - Test authentication flow

3. **Customize**
   - Add your own features
   - Modify the UI
   - Configure email service
   - Add payment gateway

4. **Deploy**
   - Read [DEPLOYMENT.md](DEPLOYMENT.md)
   - Choose your hosting platform
   - Configure production settings

## ❓ Troubleshooting

### Services won't start

```bash
# Check if ports are in use
netstat -ano | findstr :8000
netstat -ano | findstr :5432

# Clean up and restart
docker-compose down -v
docker-compose up -d --build
```

### Database connection error

```bash
# Wait for database to be ready
docker-compose up -d postgres
# Wait 10 seconds
docker-compose up -d backend
```

### Frontend can't connect to backend

1. Check backend is running: http://localhost:8000/health
2. Check CORS settings in backend/.env
3. Clear browser cache (Ctrl+Shift+Delete)

### More help

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for detailed solutions.

## 🎯 Quick Reference

### URLs
- Frontend: http://localhost
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/api/docs
- Flower: http://localhost:5555
- Health: http://localhost:8000/health

### Default Credentials
- Database: postgres/postgres
- Redis: No password (default)

### Important Files
- `.env` - Environment configuration
- `docker-compose.yml` - Service orchestration
- `backend/app/main.py` - Backend entry point
- `frontend/src/App.jsx` - Frontend entry point

### Key Directories
- `backend/app/api/routes/` - API endpoints
- `backend/app/models/` - Database models
- `backend/app/tasks/` - Background tasks
- `frontend/src/pages/` - Frontend pages
- `frontend/src/components/` - React components

## 💡 Tips

1. **Use API Docs**: The interactive API documentation at `/api/docs` is the best way to test endpoints

2. **Check Logs**: When something doesn't work, check the logs:
   ```bash
   docker-compose logs -f backend
   ```

3. **Hot Reload**: Both backend and frontend support hot reload - changes are reflected immediately

4. **Database GUI**: Use tools like pgAdmin or DBeaver to inspect the database

5. **Redis GUI**: Use Redis Commander or RedisInsight to inspect cache

## 🚨 Important Notes

- **Security**: Change default passwords in production
- **SECRET_KEY**: Generate a strong random key for production
- **DEBUG**: Set to `False` in production
- **CORS**: Configure proper origins for production
- **Backups**: Set up regular database backups

## 🎉 You're Ready!

Your e-commerce application is now running. Start building amazing features!

For detailed information, see:
- [README.md](README.md) - Complete documentation
- [DEVELOPMENT.md](DEVELOPMENT.md) - Development workflow
- [DEPLOYMENT.md](DEPLOYMENT.md) - Production deployment
- [API_TESTING.md](API_TESTING.md) - API testing guide
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Common issues

Happy coding! 🚀
