from fastapi import APIRouter
import asyncio
import time
from datetime import datetime
from app.schemas.response import success_response

router = APIRouter(prefix="/game-async", tags=["Game: Async Lab"])


def blocking_task(task_id: int, duration: float = 1.0) -> dict:
    """블로킹 작업 시뮬레이션"""
    start = time.time()
    time.sleep(duration)  # 동기 블로킹
    end = time.time()
    
    return {
        "task_id": task_id,
        "start_time": start,
        "end_time": end,
        "duration": end - start,
        "type": "blocking"
    }


async def non_blocking_task(task_id: int, duration: float = 1.0) -> dict:
    """논블로킹 작업 시뮬레이션"""
    start = time.time()
    await asyncio.sleep(duration)  # 비동기 논블로킹
    end = time.time()
    
    return {
        "task_id": task_id,
        "start_time": start,
        "end_time": end,
        "duration": end - start,
        "type": "non-blocking"
    }


@router.post("/sync")
async def run_sync_tasks(task_count: int = 5, duration: float = 1.0):
    """
    동기 방식으로 여러 작업 실행
    각 작업이 순차적으로 실행됨 (총 소요 시간: task_count * duration)
    """
    overall_start = time.time()
    results = []
    
    for i in range(task_count):
        result = blocking_task(i + 1, duration)
        results.append(result)
    
    overall_end = time.time()
    total_duration = overall_end - overall_start
    
    return success_response(
        data={
            "method": "synchronous",
            "task_count": task_count,
            "total_duration": round(total_duration, 2),
            "tasks": results,
            "efficiency": f"{round((task_count * duration / total_duration) * 100, 1)}%"
        },
        message=f"동기 작업 완료: {total_duration:.2f}초 소요"
    )


@router.post("/async")
async def run_async_tasks(task_count: int = 5, duration: float = 1.0):
    """
    비동기 방식으로 여러 작업 실행
    모든 작업이 동시에 실행됨 (총 소요 시간: ~duration)
    """
    overall_start = time.time()
    
    # 모든 작업을 동시에 실행
    tasks = [non_blocking_task(i + 1, duration) for i in range(task_count)]
    results = await asyncio.gather(*tasks)
    
    overall_end = time.time()
    total_duration = overall_end - overall_start
    
    return success_response(
        data={
            "method": "asynchronous",
            "task_count": task_count,
            "total_duration": round(total_duration, 2),
            "tasks": results,
            "efficiency": f"{round((task_count * duration / total_duration) * 100, 1)}%"
        },
        message=f"비동기 작업 완료: {total_duration:.2f}초 소요"
    )


@router.get("/info")
async def get_game_info():
    """게임 정보"""
    return success_response(
        data={
            "game_name": "Async Lab",
            "description": "동기와 비동기의 성능 차이를 실시간으로 비교합니다.",
            "endpoints": {
                "sync": "순차적으로 작업 실행 (느림)",
                "async": "동시에 작업 실행 (빠름)"
            },
            "learning_points": [
                "Blocking I/O vs Non-blocking I/O",
                "asyncio.gather의 동작 원리",
                "동시성(Concurrency)의 이점"
            ]
        }
    )