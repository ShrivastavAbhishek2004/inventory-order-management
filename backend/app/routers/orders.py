from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.order import OrderCreate, OrderListResponse, OrderResponse
from app.services import order_service

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderCreate, db: Session = Depends(get_db)):
    """Create a new order."""
    order = order_service.create_order(db, data)
    return _build_order_response(order)


@router.get("/", response_model=List[OrderListResponse])
def get_all_orders(db: Session = Depends(get_db)):
    """Get all orders (list view without items)."""
    orders = order_service.get_all_orders(db)
    return [
        OrderListResponse(
            id=order.id,
            customer_id=order.customer_id,
            customer_name=order.customer.name if order.customer else "Unknown",
            total_amount=order.total_amount,
            status=order.status,
            created_at=order.created_at,
        )
        for order in orders
    ]


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """Get a single order by ID with full details including items."""
    order = order_service.get_order(db, order_id)
    return _build_order_response(order)


@router.delete("/{order_id}")
def delete_order(order_id: int, db: Session = Depends(get_db)):
    """Delete an order by ID. Restores stock quantities."""
    order_service.delete_order(db, order_id)
    return {"message": f"Order with id {order_id} deleted successfully"}


def _build_order_response(order) -> OrderResponse:
    """Build an OrderResponse from an Order model instance."""
    return OrderResponse(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer.name if order.customer else "Unknown",
        total_amount=order.total_amount,
        status=order.status,
        created_at=order.created_at,
        items=[
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product.name if item.product else "Unknown",
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal,
            }
            for item in order.items
        ],
    )
