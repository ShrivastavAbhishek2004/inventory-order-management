import re
from typing import List

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.schemas.customer import CustomerCreate

EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$")


def _validate_email(email: str) -> None:
    """Validate email format using a simple regex. Raises 422 if invalid."""
    if not EMAIL_REGEX.match(email):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid email format: '{email}'",
        )


def create_customer(db: Session, data: CustomerCreate) -> Customer:
    """Create a new customer. Validates email format and uniqueness."""
    _validate_email(data.email)

    existing = db.query(Customer).filter(Customer.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Customer with email '{data.email}' already exists",
        )

    customer = Customer(
        name=data.name,
        email=data.email,
        phone=data.phone,
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


def get_all_customers(db: Session) -> List[Customer]:
    """Return all customers ordered by id descending."""
    return db.query(Customer).order_by(Customer.id.desc()).all()


def get_customer(db: Session, customer_id: int) -> Customer:
    """Get a single customer by ID. Raises 404 if not found."""
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with id {customer_id} not found",
        )
    return customer


def delete_customer(db: Session, customer_id: int) -> None:
    """Delete a customer by ID. Raises 404 if not found."""
    customer = get_customer(db, customer_id)
    db.delete(customer)
    db.commit()
