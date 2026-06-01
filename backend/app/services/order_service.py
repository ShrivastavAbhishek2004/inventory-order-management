from typing import List

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.customer import Customer
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.schemas.order import OrderCreate


def create_order(db: Session, data: OrderCreate) -> Order:
    """
    Create a new order with items.
    - Verifies customer exists (404)
    - Verifies each product exists (404) and has sufficient stock (400)
    - Calculates pricing, reduces stock, and commits the transaction
    """
    # Verify customer exists
    customer = db.query(Customer).filter(Customer.id == data.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with id {data.customer_id} not found",
        )

    order_items: list[OrderItem] = []
    total_amount = 0.0

    for item_data in data.items:
        # Verify product exists
        product = db.query(Product).filter(Product.id == item_data.product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {item_data.product_id} not found",
            )

        # Check sufficient stock
        if product.quantity < item_data.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Insufficient stock for product {product.name}. "
                    f"Available: {product.quantity}, Requested: {item_data.quantity}"
                ),
            )

        unit_price = product.price
        subtotal = item_data.quantity * unit_price
        total_amount += subtotal

        order_item = OrderItem(
            product_id=product.id,
            quantity=item_data.quantity,
            unit_price=unit_price,
            subtotal=subtotal,
        )
        order_items.append(order_item)

        # Reduce stock
        product.quantity -= item_data.quantity

    # Create the order
    order = Order(
        customer_id=data.customer_id,
        total_amount=total_amount,
        status="completed",
    )
    db.add(order)
    db.flush()  # Get the order ID

    # Associate items with the order
    for order_item in order_items:
        order_item.order_id = order.id
        db.add(order_item)

    db.commit()
    db.refresh(order)

    # Eager load relationships for the response
    order = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.product),
        )
        .filter(Order.id == order.id)
        .first()
    )

    return order


def get_all_orders(db: Session) -> List[Order]:
    """Return all orders with customer eagerly loaded, ordered by id descending."""
    return (
        db.query(Order)
        .options(joinedload(Order.customer))
        .order_by(Order.id.desc())
        .all()
    )


def get_order(db: Session, order_id: int) -> Order:
    """
    Get a single order by ID with customer, items, and item products eagerly loaded.
    Raises 404 if not found.
    """
    order = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.product),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with id {order_id} not found",
        )
    return order


def delete_order(db: Session, order_id: int) -> None:
    """
    Delete an order by ID.
    Restores stock quantities for each item before deletion.
    Raises 404 if not found.
    """
    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with id {order_id} not found",
        )

    # Restore stock quantities
    for item in order.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            product.quantity += item.quantity

    db.delete(order)
    db.commit()
