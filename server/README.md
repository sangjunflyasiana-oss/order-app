# 커피 주문 앱 백엔드

## DB 설정

### 1. 데이터베이스 생성

PostgreSQL에서 데이터베이스를 먼저 생성합니다:

```bash
createdb order_app_db
```

또는 psql에서:

```sql
CREATE DATABASE order_app_db;
```

### 2. .env 설정

`.env` 파일에서 `DATABASE_URL`을 실제 연결 정보로 수정:

```
DATABASE_URL=postgresql://postgres:비밀번호@localhost:5432/order_app_db
```

### 3. 테이블 생성

```bash
npm run init-db
```

### 4. 서버 실행

```bash
npm run dev
```
