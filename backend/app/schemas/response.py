from pydantic import BaseModel
from typing import Generic, TypeVar, Optional, Any

T = TypeVar('T')


class StandardResponse(BaseModel, Generic[T]):
    """표준 응답 포맷"""
    status: str  # "success" or "error"
    code: int
    message: str
    data: Optional[T] = None
    error_detail: Optional[dict] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "status": "success",
                "code": 200,
                "message": "요청이 성공적으로 처리되었습니다.",
                "data": {"result": "sample data"}
            }
        }


def success_response(data: Any = None, message: str = "요청이 성공적으로 처리되었습니다.", code: int = 200) -> dict:
    """성공 응답 생성 헬퍼 함수"""
    return {
        "status": "success",
        "code": code,
        "message": message,
        "data": data
    }


def error_response(message: str, code: int = 400, error_detail: dict = None) -> dict:
    """에러 응답 생성 헬퍼 함수"""
    return {
        "status": "error",
        "code": code,
        "message": message,
        "data": None,
        "error_detail": error_detail
    }