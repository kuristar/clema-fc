# 끌레마 FC — GitHub Pages / PWA

기존 끌레마 FC 관리 화면을 GitHub Pages에서 스마트폰 웹 앱으로 설치할 수 있도록 구성했습니다.

## 1. GitHub Pages 배포

1. GitHub에서 공개 저장소를 생성합니다. 예: clema-fc
2. ZIP을 압축 해제합니다.
3. 압축 안에 있는 파일과 icons 폴더를 저장소 최상위(main 브랜치)에 업로드합니다. ZIP 자체를 업로드하지 않습니다.
4. 저장소 Settings → Pages에서 Source를 Deploy from a branch, Branch를 main, Folder를 / (root)로 설정한 뒤 Save를 누릅니다.
5. 배포 완료 후 Enforce HTTPS를 활성화합니다.
6. GitHub Pages에 표시된 HTTPS 접속 주소를 관계자에게 공유합니다. 예: https://GITHUB_ID.github.io/clema-fc/

별도 빌드, Node.js, 서버 프로그램은 필요하지 않습니다. 상대 경로로 작성되어 프로젝트 저장소 경로에서도 작동하도록 설계했습니다. .nojekyll 파일은 정적 파일을 그대로 배포하기 위한 설정이며 업로드가 어려우면 생략할 수 있습니다.

공식 안내: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 2. 스마트폰 설치

- 갤럭시/안드로이드: Chrome으로 접속 → 로그인 화면의 앱 설치 / 홈 화면 추가 버튼 → 설치 승인.
  설치 창이 표시되지 않으면 Chrome 더보기(⋮) → 앱 설치 또는 홈 화면에 추가.
- 아이폰/아이패드: Safari로 접속 → 공유 → 홈 화면에 추가 → 웹 앱으로 열기(표시되는 경우) → 추가.
- 카카오톡 인앱 브라우저에서 지원되지 않으면 Chrome 또는 Safari로 다시 열어 주세요.
- 설치 후 홈 화면의 끌레마 FC 아이콘으로 실행하면 됩니다.

## 3. 파일 구성

- index.html: 기존 관리 화면, Supabase Auth 및 DB 연동
- manifest.webmanifest: 이름, 시작 주소, 표시 방식, 앱 아이콘
- pwa.js: 지원 브라우저 설치 버튼 및 iOS 설치 안내
- sw.js: 네트워크 우선 페이지 이동, 인터넷 연결 오류 안내
- icons/: 제공하신 구단 엠블럼을 바탕으로 제작한 아이콘(192px/512px/마스크형/Apple 180px/파비콘)
- .nojekyll: GitHub Pages의 정적 파일 배포 설정

## 4. 보안 및 운영

- 첨부 최신 소스에 포함된 Supabase URL, publishable Key, 관리자 이메일을 그대로 사용합니다. 관리자 비밀번호나 서비스 관리자 키는 추가하지 않았습니다.
- 공개 GitHub 저장소에서는 HTML과 하드코딩된 관리자 이메일도 공개됩니다. 기존 RLS가 지정된 사용자 UUID만 허용하도록 올바르게 설정되어 있는지 확인하세요.
- Supabase secret/service_role 키 및 선수 백업 JSON은 공개하지 마세요.
- Supabase Auth 로그인 세션은 기존 브라우저 세션 저장 방식을 유지합니다. 브라우저와 앱 실행 세션이 종료되면 재로그인이 필요할 수 있습니다.
- 서비스 워커는 DB 데이터, 인증 토큰, HTML을 캐시하지 않습니다. 이 앱은 인터넷 연결이 필요합니다. GitHub Pages 배포 변경은 완료된 후 다음 정상 접속/새로고침부터 반영되며, 브라우저 일반 캐시 및 배포 반영 시간은 별도로 영향을 줄 수 있습니다.
- 구단 관계자는 기존 관리자 비밀번호로 로그인합니다. 기존 RLS 및 DB 테이블 스키마는 변경하지 않았습니다.
