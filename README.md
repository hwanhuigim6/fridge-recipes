# Cookable

냉장고에 있는 재료로 만들 수 있는 요리를 찾아 주는 웹 서비스입니다.

## 실행하기

Node.js 24가 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다. 레시피는 저장소에 들어 있어 인증키가 없어도 실행됩니다.

카카오 로그인까지 쓰려면 `.env.example`을 복사해 `.env.local`을 만들고 Supabase 주소와 공개 키를 적고, Supabase의 SQL Editor에서 `supabase/` 폴더의 SQL 파일을 하나씩 실행합니다. 비워 두면 로그인만 빼고 실행됩니다.

## 레시피 새로 받기

1. `.env.example`을 복사해 `.env.local`을 만들고, [식품안전나라](https://www.foodsafetykorea.go.kr/api/main.do)에서 받은 인증키를 적습니다.
2. 레시피를 받고, 사진의 크기를 재고, 정리합니다.

   ```bash
   npm run recipes:fetch
   npm run recipes:photos
   npm run recipes:build
   ```

3. `data/ingredient-report.md`에서 재료가 맞게 나뉘었는지 확인합니다.

## 테스트

```bash
npm test
```

## 데이터 출처

레시피와 사진: 식품의약품안전처 「조리식품의 레시피 DB」
