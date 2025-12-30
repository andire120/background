from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.database import init_db
from app.core.middleware import RequestTracerMiddleware

from app.api import lobby, game_request, game_async, game_lock


@asynccontextmanager
async def lifespan(app: FastAPI):
    """앱 시작/종료 시 실행"""
    # Startup
    print("🚀 Starting Backend Playground...")
    await init_db()
    print("✅ Database initialized")
    yield
    # Shutdown
    print("👋 Shutting down...")


# FastAPI 앱 생성
app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Tracer Middleware 추가
app.add_middleware(RequestTracerMiddleware)

# 라우터 등록
app.include_router(lobby.router, prefix=settings.API_V1_STR)
app.include_router(game_request.router, prefix=settings.API_V1_STR)
app.include_router(game_async.router, prefix=settings.API_V1_STR)
app.include_router(game_lock.router, prefix=settings.API_V1_STR)


@app.get("/")
async def root():
    """루트 엔드포인트"""
    return {
        "message": "🎮 Welcome to Backend Playground!",
        "docs": "/docs",
        "api": settings.API_V1_STR
    }


@app.get("/health")
async def health_check():
    """헬스 체크"""
    return {"status": "healthy", "service": "Backend Playground"}