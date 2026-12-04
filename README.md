# 🍄 도토리 숲 카트 (Acorn Forest Kart)

동화책 느낌의 2D 온라인 카트 레이싱. 한 명이 방을 만들고 초대 링크를 보내면, 친구들이 닉네임만 입력해서 입장합니다. 2~6명이 각자 다른 PC의 브라우저로 실시간 경주합니다. 서버는 Node.js + WebSocket, 클라이언트는 설치 없는 순수 HTML/Canvas입니다.

## 빠른 시작
```bash
npm install
npm start          # http://localhost:3000
npm test           # 맵 수치 점검 + 브라우저 없는 간단 점검
```
터미널이 불편하면 `start.bat`(Windows) / `start.command`(Mac)를 더블클릭하세요. 친구와 인터넷으로 바로 해 보려면 `start-online.bat` / `start-online.command`(임시 공개 주소를 만들어 줌)를 쓰세요. 항상 켜 두는 배포는 아래 "배포" 참고.

## 조작
방향키(또는 WASD) 주행 · Shift 드리프트(부스터 게이지 충전) · Space 부스터(게이지 가득일 때) · H 조작 도우미 전환(꺼짐/보통/강함)
대기실에서 맵(3종)에 투표 → 가장 많은 표를 받은 맵으로 경주. 카트끼리 부딪히면 밀리고, 튕기고, 옆구리를 맞으면 차체가 돕니다. F2 = 충돌 모양 보기(튜닝용).

## 폴더 구조
```
server.js              방/카운트다운/순위 관리 + 정적 파일 서버 (WebSocket)
public/index.html      화면 뼈대(홈, 대기실, HUD, 순위표)
public/style.css       UI 스타일
public/maps.js         맵 3종 정의 (대기실 투표로 선택) — 새 맵은 여기에 추가
public/game.js         게임 본체: 트랙 생성, 물리, 충돌, 그리기, 네트워크 (구역별 주석 있음)
tools/smoke-test.js    가짜 DOM으로 돌리는 점검 스크립트
tools/physics-test.js 카트 충돌 상황별 점검 (정면/옆/회전/네트워크/관통/부스터)
tools/check-maps.js    맵이 겹치거나 화면 밖으로 나가지 않는지 수치 점검
docs/ARCHITECTURE.md   구조, 통신 규약, 튜닝 값, 알려진 한계, 다음 할 일  ← 먼저 읽어 보세요
start*.bat / *.command 더블클릭 실행 도우미
```

## 배포 (GitHub + Render, 무료)
1. GitHub 새 저장소에 `package.json`, `server.js`, `public` 폴더(필요하면 `docs`, `tools`도)를 올립니다. 저장소 맨 위에 `package.json`이 보여야 합니다.
2. render.com → New + → Web Service → 저장소 연결 → Language `Node`, Build `npm install`, Start `npm start`, Instance `Free`, Region `Singapore`.
3. 생성된 `https://….onrender.com` 주소로 접속해 방을 만들고 초대 링크를 보냅니다.
무료 플랜은 접속이 없으면 서버가 잠들어 첫 접속이 1분쯤 걸립니다. 서버 포트는 `PORT` 환경변수를 자동으로 읽습니다.

## 현재 상태 (솔직하게)
- 서버 방 생성 응답과, 가짜 DOM에서의 클라이언트 흐름(방 만들기→경주→완주/결과)은 점검했습니다.
- 서버의 투표 집계/속도 중계는 실제 연결 2~4개로 점검했고, 클라이언트는 가짜 DOM에서 3개 맵 모두 로딩·충돌·완주 흐름을 점검했습니다.
- **실제 브라우저에서 여러 사람이 함께 달려 본 테스트는 아직 하지 못했습니다.** (충돌 느낌, 새 맵 모양, 조작 도우미 체감은 직접 확인 필요) 그래픽 모양, 조작감, 네트워크 부드러움은 직접 확인하고 다듬어야 합니다.
