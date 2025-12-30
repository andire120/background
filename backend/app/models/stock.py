from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.core.database import Base


class Stock(Base):
    """재고 테이블"""
    __tablename__ = "stocks"
    
    id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String, nullable=False, unique=True)
    quantity = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Stock(id={self.id}, item_name='{self.item_name}', quantity={self.quantity})>"