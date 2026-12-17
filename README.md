# 2025–2026 대학 등록금 비교 대시보드

대학알리미 공시 자료를 바탕으로 학교 종류와 지역에 따른 연간 등록금을 비교하는 정적 웹사이트입니다. 학교별 비교표와 5쪽짜리 PDF 보고서, 한국어 나레이션과 자막이 들어간 모션 그래픽을 제공합니다.

## 파일 구성

| 파일 | 용도 |
| --- | --- |
| `index.html` | 대시보드 시작 페이지와 2025·2026년 비교 자료 |
| `assets/dashboard.css`, `assets/dashboard.js` | 화면 디자인과 필터·차트·비교표 동작 |
| `assets/report.pdf`, `assets/report-pages/` | PDF 원본과 페이지 안에 표시되는 미리보기 |
| `assets/motion.mp4`, `assets/poster.jpg` | 재생 영상과 영상 썸네일 |
| `.nojekyll` | GitHub Pages에서 정적 파일을 그대로 게시하도록 하는 설정 |
| `DESIGN.md` | 디자인 기준 |

## GitHub Pages에 게시하기

1. GitHub에 저장소를 만듭니다. 저장소 이름은 `tuition-dashboard`처럼 정할 수 있습니다.
2. 이 폴더의 **내용물**을 저장소 루트에 업로드하고 `main` 브랜치에 커밋합니다. 저장소의 첫 화면에서 `index.html`과 `assets/`가 바로 보여야 합니다. `.nojekyll` 파일도 포함합니다.
3. 저장소의 **Settings → Pages**를 열고 **Source**에서 **Deploy from a branch**를 선택합니다.
4. 게시 브랜치로 **main**, 폴더로 **/(root)**를 선택하고 **Save**를 누릅니다.
5. 배포가 끝나면 **Settings → Pages**의 사이트 주소를 엽니다. 프로젝트 사이트의 주소는 보통 `https://<계정>.github.io/<저장소>/` 형태입니다.

[GitHub Pages 게시 방식 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 로컬 확인과 업데이트

- `index.html`을 브라우저에서 열어 확인합니다. 별도 빌드와 서버 설치가 필요 없습니다.
- 웹페이지에는 상대 경로를 사용합니다. 파일이나 폴더를 바꾸면 `index.html`과 `assets/dashboard.js`에서 참조 경로도 함께 바꿉니다.
- 보고서를 교체할 경우 `assets/report.pdf`와 `assets/report-pages/`의 미리보기 및 페이지 수 표기를 함께 갱신합니다. 영상은 `assets/motion.mp4`와 썸네일, 재생 시간 표기를 함께 확인합니다.

## 자료와 비교 기준

- 출처는 [대학알리미](https://www.academyinfo.go.kr/index.do)의 2025·2026학년도 등록금 현황 공시 자료입니다.
- 금액 단위는 연간 만 원입니다. 기본 화면은 두 해 모두 공시 등록금이 양수이고 폐교 표기가 없는 대학교·교육대학 215곳을 비교합니다. 각 학교·캠퍼스에 같은 비중을 부여합니다.
- 학교 종류 및 지역 필터를 선택하면 대시보드 수치와 학교별 비교표가 바뀝니다. PDF와 영상은 전체 지역의 기본 분석을 설명합니다.
