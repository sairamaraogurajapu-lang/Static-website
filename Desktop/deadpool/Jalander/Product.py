from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import create_engine, Column, String, Integer, Float
from sqlalchemy.orm import sessionmaker, Session, declarative_base
from pydantic import BaseModel
from typing import Optional

# ✅ Correct DB URL
DATABASE_URL = "sqlite:///./product.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
sessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

app = FastAPI()

# ✅ Model
class Producttable(Base):
    __tablename__ = 'product'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    price = Column(Float)
    category = Column(String)
    rating = Column(Float)
    stock_quantity = Column(Integer)
    description = Column(String)

# ✅ Create table AFTER model
Base.metadata.create_all(bind=engine)

# ✅ DB Dependency
def get_db():
    db = sessionLocal()
    try:
        yield db
    finally:
        db.close()

# ✅ Pydantic Schemas
class CreateProduct(BaseModel):
    name: str
    price: float
    category: str
    rating: float
    stock_quantity: int
    description: str

class UpdateProduct(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    rating: Optional[float] = None
    stock_quantity: Optional[int] = None
    description: Optional[str] = None

# ✅ CREATE
@app.post('/product/create')
def create_product(product: CreateProduct, db: Session = Depends(get_db)):
    db_product = Producttable(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

# ✅ GET ALL
@app.get('/product/')
def get_all_products(db: Session = Depends(get_db)):
    return db.query(Producttable).all()

# ✅ GET ONE
@app.get('/product/{id}')
def get_single_product(id: int, db: Session = Depends(get_db)):
    product = db.query(Producttable).filter(Producttable.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail='Product not found')
    return product

# ✅ UPDATE
@app.put('/product/{id}')
def update_product(id: int, updated: UpdateProduct, db: Session = Depends(get_db)):
    db_product = db.query(Producttable).filter(Producttable.id == id).first()

    if not db_product:
        raise HTTPException(status_code=404, detail='Product not found')

    for key, value in updated.dict(exclude_unset=True).items():
        setattr(db_product, key, value)

    db.commit()
    db.refresh(db_product)
    return db_product

# ✅ DELETE
@app.delete('/product/{id}')
def delete_product(id: int, db: Session = Depends(get_db)):
    product = db.query(Producttable).filter(Producttable.id == id).first()

    if not product:
        raise HTTPException(status_code=404, detail='Product not found')

    db.delete(product)
    db.commit()
    return {"message": "Product deleted"}