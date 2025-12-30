from fastapi import APIRouter
from app.schemas.response import success_response

router = APIRouter(prefix="/lobby", tags=["Lobby"])


@router.get("/")
async def get_lobby():
    """로비 정보 조회 - 게임 목록 반환"""
    games = [
        {
            "id": "request-tracer",
            "title": "🕵️ Request Tracer",
            "subtitle": "요청 추적자",
            "description": "내 요청은 어디서 죽었을까? 미들웨어부터 라우터까지의 여정을 추적합니다.",
            "difficulty": "Easy",
            "topics": ["Middleware", "Request Lifecycle", "Error Handling"]
        },
        {
            "id": "async-lab",
            "title": "⚡ Async Lab",
            "subtitle": "비동기 실험실",
            "description": "Sync는 왜 느리고 Async는 왜 빠를까? 실시간으로 비교해보세요.",
            "difficulty": "Medium",
            "topics": ["Async/Await", "Concurrency", "Performance"]
        },
        {
            "id": "transaction-war",
            "title": "🔒 Transaction War",
            "subtitle": "트랜잭션 전쟁",
            "description": "동시에 100명이 1개를 사려 한다면? Race Condition과 Lock의 세계.",
            "difficulty": "Hard",
            "topics": ["Database Lock", "Race Condition", "Transaction"]
        }
    ]
    
    return success_response(
        data={"games": games},
        message="게임 목록을 성공적으로 불러왔습니다."
    )