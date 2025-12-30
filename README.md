Backend Playground
백엔드의 보이지 않는 처리 과정을 시각화하여 학습하는 인터랙티브 웹 플랫폼

🎮 프로젝트 소개
게임을 하듯 버튼을 누르면 서버 내부가 투명하게 보입니다:

Request Tracer: 미들웨어부터 라우터까지의 요청 여정 추적
Async Lab: 동기 vs 비동기 성능 비교 실험
Transaction War: Race Condition과 Database Lock 체험
📋 요구사항
Docker & Docker Compose
Node.js 18+ (프론트엔드 개발용)
Python 3.11+ (로컬 개발용, 옵션)
🚀 빠른 시작
1. 프로젝트 클론
bash
git clone <repository-url>
cd backend-playground
2. 백엔드 실행 (Docker)
bash
# Docker Compose로 DB + Backend 실행
docker-compose up -d

# 로그 확인
docker-compose logs -f backend
백엔드가 시작되면:

API: http://localhost:8000
Swagger 문서: http://localhost:8000/docs
DB: localhost:5432
3. 프론트엔드 실행
bash
cd frontend

# 패키지 설치
npm install

# 개발 서버 실행
npm run dev
프론트엔드 접속: http://localhost:5173

📁 프로젝트 구조
backend-playground/
├── docker-compose.yml          # 인프라 설정
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI 앱 진입점
│   │   ├── core/              # 설정, DB, 미들웨어
│   │   ├── models/            # SQLAlchemy 모델
│   │   ├── schemas/           # Pydantic 스키마
│   │   └── api/               # API 라우터 (게임별)
│   └── Dockerfile
└── frontend/
    ├── src/
    │   ├── api/               # Axios 클라이언트
    │   ├── components/        # 공통 컴포넌트
    │   └── features/          # 게임별 페이지
    └── package.json
🎯 핵심 기능
1️⃣ Request Tracer (요청 추적자)
학습 목표: FastAPI Request Lifecycle 이해

체험 내용:

정상 요청: 모든 미들웨어를 통과하는 과정 시각화
인증 누락: Authorization 헤더 없을 때 어디서 막히는지 확인
데이터 오류: 검증 실패 시점 추적
핵심 코드: backend/app/core/middleware.py의 RequestTracerMiddleware

2️⃣ Async Lab (비동기 실험실)
학습 목표: Blocking I/O vs Non-blocking I/O 이해

체험 내용:

5개 작업 × 1초 = 동기는 5초, 비동기는 1초
실시간 차트로 성능 차이 비교
time.sleep() vs asyncio.sleep() 동작 차이
핵심 코드: backend/app/api/game_async.py

3️⃣ Transaction War (트랜잭션 전쟁)
학습 목표: Race Condition과 Database Lock 이해

체험 내용:

Unsafe Mode: 동시 구매 시 재고가 음수로!
Safe Mode: SELECT FOR UPDATE로 안전하게 보호
10회 연속 자동 구매로 차이 극대화
핵심 코드: backend/app/api/game_lock.py

🛠️ 개발 모드
백엔드 로컬 개발
bash
cd backend

# 가상환경 생성 및 활성화
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 패키지 설치
pip install -r requirements.txt

# 환경변수 설정
export DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/playground_db

# 개발 서버 실행 (Hot reload)
uvicorn app.main:app --reload --port 8000
DB 직접 접속
bash
# PostgreSQL 컨테이너 접속
docker exec -it playground_db psql -U user -d playground_db

# 재고 테이블 확인
SELECT * FROM stocks;
📚 API 문서
Swagger UI에서 모든 API를 테스트할 수 있습니다: http://localhost:8000/docs

주요 엔드포인트
GET  /api/v1/lobby/                    # 게임 목록
POST /api/v1/game-request/trace        # 요청 추적
POST /api/v1/game-async/sync           # 동기 실행
POST /api/v1/game-async/async          # 비동기 실행
GET  /api/v1/game-lock/stock           # 재고 조회
POST /api/v1/game-lock/purchase/unsafe # 안전하지 않은 구매
POST /api/v1/game-lock/purchase/safe   # 안전한 구매
POST /api/v1/game-lock/reset           # 재고 초기화
🔧 트러블슈팅
백엔드 컨테이너가 시작되지 않을 때
bash
# 로그 확인
docker-compose logs backend

# DB 연결 확인
docker-compose ps

# 컨테이너 재시작
docker-compose restart backend
DB 초기화가 필요할 때
bash
# 볼륨 포함 완전 삭제
docker-compose down -v

# 재시작
docker-compose up -d
포트 충돌
bash
# 8000번 포트 사용 중인 프로세스 확인
lsof -i :8000  # Mac/Linux
netstat -ano | findstr :8000  # Windows

# docker-compose.yml에서 포트 변경 가능
🎓 학습 포인트
각 게임을 통해 배울 수 있는 것들:

Request Tracer
Middleware의 실행 순서
FastAPI의 Dependency Injection
에러 핸들링 전략
Async Lab
asyncio.gather()의 동작 원리
I/O Bound vs CPU Bound
동시성(Concurrency) vs 병렬성(Parallelism)
Transaction War
ACID 특성
트랜잭션 격리 수준
Optimistic Lock vs Pessimistic Lock
Database Connection Pool
📊 표준 응답 포맷
모든 API는 통일된 응답 구조를 사용합니다:

json
{
  "status": "success",
  "code": 200,
  "message": "요청이 성공적으로 처리되었습니다.",
  "data": {
    "result": "..."
  }
}
에러 응답:

json
{
  "status": "error",
  "code": 400,
  "message": "유효하지 않은 요청입니다.",
  "data": null,
  "error_detail": {
    "field": "token",
    "reason": "missing"
  }
}
🚀 배포
Docker로 프로덕션 배포
bash
# 프로덕션 빌드
docker-compose -f docker-compose.prod.yml up -d

# 환경변수 설정
# .env 파일 생성 후 DATABASE_URL 등 설정
프론트엔드 빌드
bash
cd frontend
npm run build

# dist/ 폴더를 정적 파일 서버에 배포
🤝 기여하기
Fork the Project
Create your Feature Branch (git checkout -b feature/AmazingFeature)
Commit your Changes (git commit -m 'Add some AmazingFeature')
Push to the Branch (git push origin feature/AmazingFeature)
Open a Pull Request
📝 라이선스
MIT License

👨‍💻 만든이
Backend Playground - 게임처럼 배우는 백엔드

Happy Learning! 🎮

