from fastapi import APIRouter, Request, HTTPException, Header
from pydantic import BaseModel, Field
from typing import Optional
from app.schemas.response import success_response, error_response

router = APIRouter(prefix="/game-request", tags=["Game: Request Tracer"])


class TraceRequest(BaseModel):
    """요청 시나리오"""
    scenario: str = Field(..., description="normal, missing_auth, invalid_data 중 하나")
    user_data: Optional[dict] = None


@router.post("/trace")
async def trace_request(
    request: Request,
    body: TraceRequest,
    authorization: Optional[str] = Header(None)
):
    """
    요청 추적 엔드포인트
    - normal: 정상 요청
    - missing_auth: 인증 헤더 누락
    - invalid_data: 데이터 검증 실패
    """
    # 미들웨어에서 생성한 trace_log 가져오기
    trace_log = request.state.trace_log
    
    # 시나리오별 처리
    if body.scenario == "missing_auth":
        if not authorization:
            trace_log.add_log("Endpoint Logic", "FAIL", "Authorization required but not provided")
            return {
                "status": "error",
                "code": 401,
                "message": "인증 토큰이 필요합니다.",
                "data": {
                    "trace": trace_log.get_logs(),
                    "scenario": body.scenario
                },
                "error_detail": {"field": "authorization", "reason": "missing"}
            }
    
    elif body.scenario == "invalid_data":
        trace_log.add_log("Data Validation", "FAIL", "User data validation failed")
        return {
            "status": "error",
            "code": 422,
            "message": "유효하지 않은 데이터 형식입니다.",
            "data": {
                "trace": trace_log.get_logs(),
                "scenario": body.scenario
            },
            "error_detail": {"field": "user_data", "reason": "validation_error"}
        }
    
    # 정상 처리
    trace_log.add_log("Endpoint Logic", "PASS", "Request processed successfully")
    trace_log.add_log("Database Query", "PASS", "Data saved to database")
    
    return success_response(
        data={
            "trace": trace_log.get_logs(),
            "result": "Request processed successfully",
            "scenario": body.scenario
        },
        message="요청이 성공적으로 처리되었습니다."
    )


@router.get("/info")
async def get_game_info():
    """게임 정보 및 시나리오 설명"""
    return success_response(
        data={
            "game_name": "Request Tracer",
            "scenarios": [
                {
                    "id": "normal",
                    "name": "정상 요청",
                    "description": "모든 검증을 통과하는 정상적인 요청",
                    "requires_auth": True
                },
                {
                    "id": "missing_auth",
                    "name": "인증 누락",
                    "description": "Authorization 헤더가 없는 요청",
                    "requires_auth": False
                },
                {
                    "id": "invalid_data",
                    "name": "데이터 오류",
                    "description": "잘못된 형식의 데이터 전송",
                    "requires_auth": True
                }
            ]
        }
    )