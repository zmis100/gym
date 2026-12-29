# GYM

짐박스 건대입구점 기구로 짠 개인용 상체·하체 주 2회 루틴과 운동 기록 앱 (PWA).

- 주소: https://zmis100.github.io/gym/
- 폰 크롬에서 열고 메뉴 → "홈 화면에 추가"하면 앱처럼 쓸 수 있어요.
- 운동 기록·몸무게는 폰 브라우저(localStorage)에만 저장되고 서버로 보내지 않아요.
- 몸 사진(앞, 옆, 뒤)은 장당 85KB 안쪽으로 줄여 폰 브라우저(IndexedDB)에만 저장하고, 백업은 파일로 받아요.
- 할 일 알림(사진, 몸무게, 쉰 날)은 앱 안에 뜨고, 홈 화면에 추가한 크롬 앱에서는 폰 알림으로도 와요. 폰 알림 시각은 크롬이 정해요.

## 자료 출처
- 자세 사진: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, 퍼블릭 도메인) — `img/`
- 기구 사진: 짐박스 기구 데이터의 이미지 주소에서 불러와요 (저장소에는 넣지 않음)
- 화면 구성 참고: GymMane · openGym · Liftosaur · Flex
