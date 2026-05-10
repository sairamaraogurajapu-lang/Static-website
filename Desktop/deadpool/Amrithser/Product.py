from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import Column, Integer, String, create_engine, Float
from sqlalchemy.orm import sessionmaker, declarative_base, Session
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ✅ NEW IMPORTS FOR REACT
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# ---------------- DATABASE ----------------
Base = declarative_base()

DATABASE_URL = "sqlite:///./Products.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)

# ---------------- MODEL ----------------
class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    category = Column(String)
    price = Column(Float)
    rating = Column(Float)
    stock_quantity = Column(Integer)
    description = Column(String)

Base.metadata.create_all(bind=engine)

# ---------------- APP ----------------
app = FastAPI()

# ✅ CORS (optional for dev, safe to keep)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- REACT STATIC ----------------
# Make sure you copied React build folder into backend
app.mount("/static", StaticFiles(directory="build/static"), name="static")

@app.get("/")
def serve_react():
    return FileResponse("build/index.html")

# React routing support
@app.get("/{full_path:path}")
def catch_all(full_path: str):
    return FileResponse("build/index.html")

# ---------------- SCHEMAS ----------------
class ProductCreate(BaseModel):
    id: int
    name: str
    category: str
    price: float
    rating: float
    stock_quantity: int
    description: str

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    rating: Optional[float] = None
    stock_quantity: Optional[int] = None
    description: Optional[str] = None

# ---------------- DB DEPENDENCY ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ---------------- CRUD ----------------
@app.post("/products")
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    db_product = Product(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

@app.get("/products")
def get_products(db: Session = Depends(get_db)):
    return db.query(Product).all()

@app.get("/products/{id}")
def get_product(id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.put("/products/{id}")
def update_product(id: int, updated: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    for key, value in updated.dict(exclude_unset=True).items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)
    return product

@app.delete("/products/{id}")
def delete_product(id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    db.delete(product)
    db.commit()
    return {"message": "Deleted"}

# ---------------- SEARCH ----------------
@app.get("/search")
def search_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product)

    if q:
        query = query.filter(Product.name.ilike(f"%{q}%"))
    if category:
        query = query.filter(Product.category == category)
    if min_price:
        query = query.filter(Product.price >= min_price)
    if max_price:
        query = query.filter(Product.price <= max_price)

    if sort == "price_asc":
        query = query.order_by(Product.price.asc())
    elif sort == "price_desc":
        query = query.order_by(Product.price.desc())
    elif sort == "rating":
        query = query.order_by(Product.rating.desc())

    return query.all()

# ---------------- RECOMMEND ----------------
@app.post("/recommend")
def recommend(data: dict, db: Session = Depends(get_db)):
    category = data.get("category")
    max_price = data.get("max_price")

    query = db.query(Product)

    if category:
        query = query.filter(Product.category == category)
    if max_price:
        query = query.filter(Product.price <= max_price)

    return query.order_by(Product.rating.desc()).limit(5).all()

# ---------------- CHECKOUT ----------------
@app.post("/cart/checkout")
def checkout(data: dict, db: Session = Depends(get_db)):
    items = data["items"]

    subtotal = 0
    tax = 0

    for item in items:
        product = db.query(Product).filter(Product.id == item["product_id"]).first()

        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        total = product.price * item["quantity"]
        subtotal += total

        if product.category.lower() == "electronics":
            tax += total * 0.05

    discount = 0
    if subtotal > 5000:
        discount = subtotal * 0.10

    final = subtotal - discount + tax

    return {
        "subtotal": subtotal,
        "discount": discount,
        "tax": tax,
        "final_amount": final
    }
