from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from datetime import datetime
from typing import List, Dict
import time


class TraceLog:
    """요청 추적 로그를 저장하는 싱글톤 클래스"""
    def __init__(self):
        self.logs: List[Dict] = []
    
    def add_log(self, step: str, status: str, message: str = ""):
        """로그 추가"""
        self.logs.append({
            "step": step,
            "status": status,
            "message": message,
            "timestamp": datetime.now().strftime("%H:%M:%S.%f")[:-3]
        })
    
    def get_logs(self) -> List[Dict]:
        """로그 반환"""
        return self.logs.copy()
    
    def clear(self):
        """로그 초기화"""
        self.logs.clear()


class RequestTracerMiddleware(BaseHTTPMiddleware):
    """요청을 추적하는 미들웨어"""
    
    async def dispatch(self, request: Request, call_next):
        # 요청마다 새로운 TraceLog 인스턴스 생성
        trace_log = TraceLog()
        request.state.trace_log = trace_log
        
        # 1단계: 미들웨어 진입
        trace_log.add_log("Middleware Entry", "PASS", "Request received by middleware")
        
        # 2단계: CORS 체크 (시뮬레이션)
        trace_log.add_log("CORS Check", "PASS", "CORS validation successful")
        
        # 3단계: 헤더 검증
        auth_header = request.headers.get("authorization")
        if request.url.path.startswith("/api/v1/game-request") and not auth_header:
            trace_log.add_log("Auth Check", "FAIL", "Missing authorization header")
        else:
            trace_log.add_log("Auth Check", "PASS", "Authorization header present")
        
        # 요청 처리 시간 측정
        start_time = time.time()
        
        try:
            # 4단계: 라우터로 전달
            trace_log.add_log("Route Handler", "PROCESSING", "Forwarding to route handler")
            response = await call_next(request)
            
            # 5단계: 응답 생성
            process_time = (time.time() - start_time) * 1000
            trace_log.add_log("Response Built", "PASS", f"Response generated in {process_time:.2f}ms")
            
            return response
            
        except Exception as e:
            # 에러 발생 시
            trace_log.add_log("Error Handler", "FAIL", str(e))
            raise