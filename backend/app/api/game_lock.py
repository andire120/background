from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.stock import Stock
from app.schemas.response import success_response, error_response
import asyncio

router = APIRouter(prefix="/game-lock", tags=["Game: Transaction War"])


@router.get("/stock")
async def get_stock(db: AsyncSession = Depends(get_db)):
    """현재 재고 조회"""
    result = await db.execute(
        select(Stock).where(Stock.item_name == "Limited Edition Item")
    )
    stock = result.scalar_one_or_none()
    
    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")
    
    return success_response(
        data={
            "item_name": stock.item_name,
            "quantity": stock.quantity,
            "last_updated": stock.updated_at.isoformat() if stock.updated_at else None
        }
    )


@router.post("/purchase/unsafe")
async def purchase_unsafe(db: AsyncSession = Depends(get_db)):
    """
    안전하지 않은 구매 (Race Condition 발생 가능)
    SELECT -> CHECK -> UPDATE 패턴
    """
    # 1. 재고 조회
    result = await db.execute(
        select(Stock).where(Stock.item_name == "Limited Edition Item")
    )
    stock = result.scalar_one_or_none()
    
    if not stock:
        return error_response("재고를 찾을 수 없습니다.", code=404)
    
    # 2. 재고 확인
    if stock.quantity <= 0:
        return error_response("재고가 부족합니다.", code=400)
    
    # 시뮬레이션: 다른 요청이 끼어들 수 있는 시간
    await asyncio.sleep(0.01)
    
    # 3. 재고 감소
    stock.quantity -= 1
    await db.commit()
    await db.refresh(stock)
    
    return success_response(
        data={
            "message": "구매 완료 (Unsafe Mode)",
            "remaining_quantity": stock.quantity,
            "warning": "⚠️ Race Condition 발생 가능!"
        }
    )


@router.post("/purchase/safe")
async def purchase_safe(db: AsyncSession = Depends(get_db)):
    """
    안전한 구매 (Pessimistic Lock 사용)
    SELECT ... FOR UPDATE 패턴
    """
    # 1. 재고 조회 및 행 잠금
    result = await db.execute(
        select(Stock)
        .where(Stock.item_name == "Limited Edition Item")
        .with_for_update()  # 비관적 잠금 (Pessimistic Lock)
    )
    stock = result.scalar_one_or_none()
    
    if not stock:
        return error_response("재고를 찾을 수 없습니다.", code=404)
    
    # 2. 재고 확인
    if stock.quantity <= 0:
        return error_response("재고가 부족합니다.", code=400)
    
    # 시뮬레이션: 다른 요청은 대기해야 함
    await asyncio.sleep(0.01)
    
    # 3. 재고 감소
    stock.quantity -= 1
    await db.commit()
    await db.refresh(stock)
    
    return success_response(
        data={
            "message": "구매 완료 (Safe Mode)",
            "remaining_quantity": stock.quantity,
            "info": "✅ Database Lock으로 안전하게 보호됨"
        }
    )


@router.post("/reset")
async def reset_stock(quantity: int = 100, db: AsyncSession = Depends(get_db)):
    """재고 초기화"""
    result = await db.execute(
        select(Stock).where(Stock.item_name == "Limited Edition Item")
    )
    stock = result.scalar_one_or_none()
    
    if not stock:
        stock = Stock(item_name="Limited Edition Item", quantity=quantity)
        db.add(stock)
    else:
        stock.quantity = quantity
    
    await db.commit()
    await db.refresh(stock)
    
    return success_response(
        data={
            "message": f"재고가 {quantity}개로 초기화되었습니다.",
            "quantity": stock.quantity
        }
    )


@router.get("/info")
async def get_game_info():
    """게임 정보"""
    return success_response(
        data={
            "game_name": "Transaction War",
            "description": "동시 요청 상황에서 Race Condition과 Lock의 동작을 비교합니다.",
            "modes": {
                "unsafe": "일반 SELECT-UPDATE (Race Condition 발생)",
                "safe": "SELECT FOR UPDATE (Pessimistic Lock)"
            },
            "learning_points": [
                "Race Condition이란?",
                "Database Lock의 종류",
                "트랜잭션 격리 수준",
                "성능 vs 안전성 트레이드오프"
            ]
        }
    )