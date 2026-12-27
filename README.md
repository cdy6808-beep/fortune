# 행사 뽑기 놀이터

강아지상·고양이상 판독기와 행사용 뽑기 도구 6가지: 운세 로또, 이름 공 떨어뜨리기, 행운 룰렛, 팀 나누기, 사다리 타기, 경품 번호 추첨기.
명단과 결과는 서버로 보내지 않고 브라우저(localStorage)에 저장합니다.

| 파일 (`public/`) | 내용 |
| :--- | :--- |
| `index.html` | 화면 구성, 제휴 문의 폼 |
| `style.css` | 디자인 |
| `lotto.js` | 생일 운세 로또 |
| `app.js` | 화면 전환, 명단, 룰렛, 팀, 사다리, 경품 번호 |
| `balls.js` | 이름 공 떨어뜨리기 (물리 코스와 순위) |
| `pet.js` | 강아지상·고양이상 판독기 (Teachable Machine 모델 `mAc-qVtUU`) |
| `tf.min.js`, `tm-image.min.js` | TensorFlow.js 1.3.1, Teachable Machine Image 0.8.5 (Apache-2.0) |
| `comments.js` | Disqus 댓글 (shortname: `daily-happy`) |
| `guide-*.html`, `about`, `privacy`, `terms` | 안내 글과 정책. `build/pages.py`로 만듦 |
| `matter.min.js` | 물리 엔진 Matter.js 0.20.0 (MIT) |

`main`에 올리면 Cloudflare Pages가 https://event-fortune.pages.dev 에 자동 배포합니다.
2026-12-27에 `Choi-ai-study` 저장소에서 옮겨 왔습니다. 이전 커밋 기록은 그 저장소에 있습니다.
