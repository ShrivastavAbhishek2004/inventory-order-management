from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import customers, dashboard, orders, products

app = FastAPI(
    title="Inventory & Order Management API",
    version="1.0.0",
    description="A complete backend API for managing inventory, customers, and orders.",
)

# CORS middleware
origins = settings.cors_origins_list
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False if origins == ["*"] else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(dashboard.router)


@app.on_event("startup")
def on_startup():
    """Create all database tables on startup."""
    # Import models to ensure they are registered with Base
    import app.models  # noqa: F401
    Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    """Health check endpoint."""
    return {"status": "healthy", "message": "Inventory & Order Management API"}
