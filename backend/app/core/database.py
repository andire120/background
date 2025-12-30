from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.core.config import settings

# 비동기 엔진 생성
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True,  # SQL 로깅 활성화
    future=True,
    pool_pre_ping=True,
)

# 비동기 세션 팩토리
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

# Base 클래스
Base = declarative_base()


async def get_db():
    """DB 세션 의존성"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    """데이터베이스 초기화"""
    async with engine.begin() as conn:
        # 모든 테이블 생성
        await conn.run_sync(Base.metadata.create_all)
        
    # 초기 데이터 삽입
    from app.models.stock import Stock
    async with AsyncSessionLocal() as session:
        # 기존 데이터 확인
        from sqlalchemy import select
        result = await session.execute(select(Stock).where(Stock.item_name == "Limited Edition Item"))
        existing = result.scalar_one_or_none()
        
        if not existing:
            # 초기 재고 생성
            stock = Stock(item_name="Limited Edition Item", quantity=100)
            session.add(stock)
            await session.commit()
            print("✅ Initial stock created: 100 units")