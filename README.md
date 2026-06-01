# 📦 Inventory & Order Management System

A full-stack, production-ready Inventory & Order Management System for businesses to manage products, customers, orders, and inventory tracking.

![Tech Stack](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## 🚀 Live Demo

| Service | URL |
|---------|-----|
| **Frontend** | [https://inventory-frontend.vercel.app](https://inventory-frontend.vercel.app) |
| **Backend API** | [https://inventory-backend-7f66.onrender.com](https://inventory-backend-7f66.onrender.com) |
| **API Docs** | [Swagger UI](https://inventory-backend-7f66.onrender.com/docs) |

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Axios, React Router |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy 2.0, Pydantic v2 |
| **Database** | PostgreSQL 16 |
| **Containerization** | Docker, Docker Compose |
| **Deployment** | Vercel (frontend), Render (backend), Neon (PostgreSQL) |

## 📋 Features

### Product Management
- Create, read, update, and delete products
- Unique SKU validation
- Real-time stock tracking
- Price management

### Customer Management
- Create and manage customer profiles
- Unique email validation
- Customer directory with search

### Order Management
- Create orders with multiple products
- Automatic inventory reduction on order creation
- Stock restoration on order cancellation
- Auto-calculated order totals
- Insufficient stock validation

### Dashboard
- Total products, customers, and orders overview
- Revenue tracking
- Low stock alerts (quantity ≤ 10)

## 🏗️ Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI entry point
│   │   ├── config.py         # Environment configuration
│   │   ├── database.py       # SQLAlchemy setup
│   │   ├── models/           # Database models
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── routers/          # API route handlers
│   │   └── services/         # Business logic
│   ├── Dockerfile
│   ├── .dockerignore
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔌 API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/products` | Create a new product |
| `GET` | `/products` | List all products |
| `GET` | `/products/{id}` | Get product by ID |
| `PUT` | `/products/{id}` | Update product |
| `DELETE` | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/customers` | Create a new customer |
| `GET` | `/customers` | List all customers |
| `GET` | `/customers/{id}` | Get customer by ID |
| `DELETE` | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/orders` | Create a new order |
| `GET` | `/orders` | List all orders |
| `GET` | `/orders/{id}` | Get order details |
| `DELETE` | `/orders/{id}` | Cancel/delete order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard/summary` | Get dashboard summary |

## 🐳 Getting Started with Docker

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) installed
- [Docker Compose](https://docs.docker.com/compose/install/) installed

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/ShrivastavAbhishek2004/inventory-order-management.git
   cd inventory-order-management
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```

3. **Build and run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs (Swagger): http://localhost:8000/docs

### Stop the application
```bash
docker-compose down
```

### Stop and remove volumes (reset database)
```bash
docker-compose down -v
```

## 💻 Local Development (Without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variable
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

# Run the server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:8000" > .env

# Run development server
npm run dev
```

## 🐳 Docker Hub

The backend Docker image is available on Docker Hub:

```bash
docker pull shrivastavabhishek2004/inventory-backend:latest
```

## 📦 Deployment

### Backend (Render)
1. Create a new **Web Service** on [Render](https://render.com)
2. Connect your GitHub repository
3. Set root directory to `backend`
4. Set environment to **Docker**
5. Add environment variables:
   - `DATABASE_URL` — your Neon PostgreSQL connection string
   - `CORS_ORIGINS` — your Vercel frontend URL

### Database (Neon)
1. Create a free PostgreSQL database on [Neon](https://neon.tech)
2. Copy the connection string
3. Add it as `DATABASE_URL` in Render

### Frontend (Vercel)
1. Import your GitHub repository on [Vercel](https://vercel.com)
2. Set root directory to `frontend`
3. Set framework preset to **Vite**
4. Add environment variable:
   - `VITE_API_URL` — your Render backend URL

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | `postgres` |
| `DB_NAME` | PostgreSQL database name | `inventory_db` |
| `DATABASE_URL` | Full database connection URL | (composed from above) |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | `http://localhost:5173,http://localhost:3000` |
| `DEBUG` | Enable debug mode | `true` |
| `VITE_API_URL` | Backend API URL for frontend | `http://localhost:8000` |

## 📄 Business Rules

- ✅ Product SKU must be unique
- ✅ Customer email must be unique
- ✅ Product quantity cannot be negative
- ✅ Orders rejected if inventory is insufficient
- ✅ Creating an order automatically reduces available stock
- ✅ Cancelling an order restores stock
- ✅ Order total is auto-calculated by the backend
- ✅ All APIs include proper error handling and validation

## 📝 License

This project is created for educational/assessment purposes.
