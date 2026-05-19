# E-Commerce Full-Stack Application

A production-ready, scalable e-commerce platform built with modern technologies and best practices.

## 🚀 Features

### Core Features
- ✅ User authentication & authorization (JWT)
- ✅ Role-based access control (User, Seller, Admin)
- ✅ Product management with categories
- ✅ Shopping cart functionality
- ✅ Order management & tracking
- ✅ Real-time notifications via WebSocket
- ✅ Background task processing with Celery
- ✅ Redis caching for performance
- ✅ Responsive UI with Tailwind CSS
- ✅ RESTful API with OpenAPI documentation

### Technical Features
- ✅ Async/await architecture
- ✅ Database migrations with Alembic
- ✅ Request/response logging
- ✅ Rate limiting
- ✅ Security headers
- ✅ Error handling & validation
- ✅ Health check endpoints
- ✅ Docker containerization
- ✅ Production-ready configuration

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI 0.109+
- **Database**: PostgreSQL 15+ with SQLAlchemy 2.0
- **Cache**: Redis 7+
- **Task Queue**: Celery 5.3+
- **WebSocket**: FastAPI WebSocket
- **Authentication**: JWT (python-jose)
- **Validation**: Pydantic v2

### Frontend
- **Framework**: React 18+
- **Build Tool**: Vite 5+
- **Routing**: React Router v6
- **State Management**: Zustand + TanStack Query
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Forms**: React Hook Form + Zod

### DevOps
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (for frontend)
- **Process Manager**: Uvicorn (for backend)
- **Task Monitoring**: Flower

## 📋 Prerequisites

- Docker & Docker Compose (recommended)
- OR:
  - Python 3.11+
  - Node.js 20+
  - PostgreSQL 15+
  - Redis 7+

## 🚀 Quick Start with Docker

### 1. Clone the repository

```bash
git clone <repository-url>
cd E-COMMERCE
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set your configuration:
- Database credentials
- Secret key for JWT
- CORS origins
- Other optional settings

### 3. Start all services

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database (port 5432)
- Redis cache (port 6379)
- Backend API (port 8000)
- Frontend (port 80)
- Celery worker
- Celery beat (scheduler)
- Flower (Celery monitoring, port 5555)

### 4. Access the application

- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/api/docs
- **Flower (Task Monitor)**: http://localhost:5555

### 5. Stop services

```bash
docker-compose down
```

To remove volumes (database data):
```bash
docker-compose down -v
```

## 🔧 Development Setup (Without Docker)

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your settings
```

5. **Run database migrations**
```bash
alembic upgrade head
```

6. **Start the backend**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

7. **Start Celery worker (in another terminal)**
```bash
celery -A app.tasks.celery_app worker --loglevel=info
```

8. **Start Celery beat (in another terminal)**
```bash
celery -A app.tasks.celery_app beat --loglevel=info
```

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your API URL
```

4. **Start development server**
```bash
npm run dev
```

Frontend will be available at http://localhost:5173

## 📁 Project Structure

```
E-COMMERCE/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── middleware/      # Custom middleware
│   │   │   │   ├── logging.py
│   │   │   │   ├── rate_limit.py
│   │   │   │   ├── security.py
│   │   │   │   └── error_handler.py
│   │   │   ├── routes/          # API endpoints
│   │   │   └── dependencies.py  # Dependency injection
│   │   ├── core/
│   │   │   ├── config.py        # Configuration
│   │   │   ├── security.py      # JWT & password utils
│   │   │   ├── cache.py         # Redis cache manager
│   │   │   ├── exceptions.py    # Custom exceptions
│   │   │   └── responses.py     # Response models
│   │   ├── db/
│   │   │   ├── database.py      # Database setup
│   │   │   └── redis.py         # Redis setup
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── services/            # Business logic
│   │   ├── tasks/               # Celery tasks
│   │   │   ├── celery_app.py
│   │   │   ├── email.py
│   │   │   ├── orders.py
│   │   │   └── notifications.py
│   │   ├── websockets/          # WebSocket handlers
│   │   │   ├── manager.py
│   │   │   └── handlers.py
│   │   └── main.py              # Application entry
│   ├── alembic/                 # Database migrations
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                 # API client
│   │   ├── components/          # React components
│   │   ├── hooks/               # Custom hooks
│   │   ├── pages/               # Page components
│   │   ├── store/               # State management
│   │   ├── lib/                 # Utilities
│   │   └── App.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with salt
- **Rate Limiting**: Redis-based rate limiting
- **Security Headers**: X-Frame-Options, CSP, etc.
- **Input Validation**: Pydantic validation
- **SQL Injection Prevention**: SQLAlchemy ORM
- **CORS Configuration**: Configurable origins
- **Token Blacklisting**: Redis-based token revocation

## 📊 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

### Main Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

#### Products
- `GET /api/products` - List products (with pagination)
- `GET /api/products/{id}` - Get product details
- `POST /api/products` - Create product (seller/admin)
- `PUT /api/products/{id}` - Update product (seller/admin)
- `DELETE /api/products/{id}` - Delete product (seller/admin)

#### Orders
- `GET /api/orders` - List user orders
- `GET /api/orders/{id}` - Get order details
- `POST /api/orders` - Create order
- `PUT /api/orders/{id}/status` - Update order status (admin)

#### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (admin)

#### Admin
- `GET /api/admin/users` - List all users
- `GET /api/admin/orders` - List all orders
- `GET /api/admin/stats` - Get statistics

### WebSocket Endpoints

- `WS /ws` - Main WebSocket connection
- `WS /ws/notifications` - Notifications channel
- `WS /ws/orders/{order_id}` - Order tracking

## 🔄 Background Tasks

Celery handles asynchronous tasks:

- **Email Tasks**: Welcome emails, order confirmations, status updates
- **Order Processing**: Inventory updates, payment processing
- **Notifications**: Real-time user notifications
- **Cleanup**: Expired cart cleanup (scheduled)
- **Reports**: Sales report generation

Monitor tasks at: http://localhost:5555 (Flower)

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm run test
```

## 📈 Performance Optimization

- **Redis Caching**: Product listings, categories, user sessions
- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: Efficient database connections
- **Async Operations**: Non-blocking I/O operations
- **CDN Ready**: Static assets optimized for CDN
- **Gzip Compression**: Nginx compression enabled

## 🔍 Monitoring & Logging

- **Request Logging**: All API requests logged with timing
- **Error Tracking**: Comprehensive error logging
- **Health Checks**: `/health` endpoint for monitoring
- **Celery Monitoring**: Flower dashboard
- **Database Health**: Connection status in health check

## 🚀 Production Deployment

### Environment Variables

Ensure all production environment variables are set:
- Strong `SECRET_KEY` (min 32 characters)
- Production database URL
- Redis URL
- CORS origins (your domain)
- `DEBUG=False`

### Database Migrations

```bash
alembic upgrade head
```

### SSL/TLS

Configure SSL certificates in Nginx for HTTPS.

### Scaling

- **Horizontal Scaling**: Run multiple backend instances behind a load balancer
- **Database**: Use PostgreSQL replication for read replicas
- **Redis**: Use Redis Cluster for high availability
- **Celery**: Scale workers based on task load

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review API docs at `/api/docs`

## 🎯 Roadmap

- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Email service integration (SendGrid/AWS SES)
- [ ] Product reviews and ratings
- [ ] Wishlist functionality
- [ ] Advanced search and filters
- [ ] Admin analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Social authentication
- [ ] Product recommendations

---

Built with ❤️ using FastAPI, React, PostgreSQL, Redis, and Celery
