from typing import List

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


def create_product(db: Session, product_data: ProductCreate) -> Product:
    """Create a new product. Raises 409 if SKU already exists."""
    existing = db.query(Product).filter(Product.sku == product_data.sku).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Product with SKU '{product_data.sku}' already exists",
        )

    product = Product(
        name=product_data.name,
        sku=product_data.sku,
        price=product_data.price,
        quantity=product_data.quantity,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def get_all_products(db: Session) -> List[Product]:
    """Return all products ordered by id descending."""
    return db.query(Product).order_by(Product.id.desc()).all()


def get_product(db: Session, product_id: int) -> Product:
    """Get a single product by ID. Raises 404 if not found."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id {product_id} not found",
        )
    return product


def update_product(db: Session, product_id: int, product_data: ProductUpdate) -> Product:
    """Update an existing product. Raises 404 if not found, 409 if SKU conflicts."""
    product = get_product(db, product_id)

    update_fields = product_data.model_dump(exclude_unset=True)

    if "sku" in update_fields and update_fields["sku"] != product.sku:
        existing = db.query(Product).filter(Product.sku == update_fields["sku"]).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Product with SKU '{update_fields['sku']}' already exists",
            )

    for field, value in update_fields.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product_id: int) -> None:
    """Delete a product by ID. Raises 404 if not found."""
    product = get_product(db, product_id)
    db.delete(product)
    db.commit()
