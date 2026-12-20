# 히어타운 v3

## 실행
Chrome에서 HearTown.html을 엽니다. 한국어 음성, 글꼴, 3D 지도와 효과음이 HTML에 포함되어 있습니다. 자세한 조작은 guide.txt와 게임의 도움말에서 확인하세요. 서울의 경복궁·한강·남산타워와 놀이공원의 야외정원·실내 놀이관·동물원은 거리 훈련을 위한 가상 지도입니다.

## 빌드
Node.js 24에서 아래 명령을 실행합니다.

    npm ci
    npm run build
    npm test
    node v3-test.mjs
    node v2duels.cjs

## 소스
world.mjs는 보행 그래프와 이동 판정, v3.mjs는 고정 지표와 지팡이, 거리 탐색, 상자 및 추격 소음을 정의합니다. gearRules에서 탐색 거리, 아이템 범위·시간·횟수를 조절합니다. game.js가 메뉴와 진행, 저장, 음성 안내를 연결합니다. scene.js와 landmarks.js, palace.js, seoul.js, amusement.js가 장면을 그립니다. audio.js는 캐릭터 기준 방향음과 발화를 담당합니다. speech.json에는 오프라인 한국어 조각 음원이 들어 있습니다.

## 브라우저 회귀 검사
Chrome과 Playwright가 있는 환경에서 먼저 빌드한 뒤 실행합니다. PLAYWRIGHT_PATH 환경 변수로 이미 설치한 Playwright를 지정할 수 있습니다.

    node exploration-test.cjs
    node v3-duel-test.cjs
    node v3-flow.cjs
    node v3-visual.cjs

v3-flow는 실제 메뉴를 통해 지팡이, 질문, 1~5분 시간 정지, 상자 획득과 아이템 사용, 이어하기와 결과 지급을 확인합니다. 재현을 위해 돌멩이·깃털 보유 상태와 종료 직전 한 구간은 고정한 저장 데이터를 사용합니다. v3-visual은 터치 모의 입력으로 6개 장소를 렌더링하고 시점 전환을 확인합니다. 화면 읽기 모드의 라이브 영역 검사와 실제 보조공학 기기에서의 청취 평가는 별개입니다.

## 저장
동일 파일 경로와 브라우저의 HearTown.1 저장을 사용합니다. 이전 별과 음표는 유지하고, 숨겨진 장소의 옛 기록도 보존합니다. 종료된 퀘스트는 이어하기 목록에서 제외합니다. 지팡이와 보폭은 프로필에, 강아지 위치와 대결 사용 여부·단서·아이템은 현재 판에 저장합니다.

## 현장 녹음과 순환 산책로
field-audio.json에는 24 kHz 모노 PCM 녹음 발췌가 들어 있습니다. 편집된 개별 녹음의 저작자와 라이선스는 field-sources.txt에 명시되어 있습니다. 배포 HTML에도 출처를 포함합니다. districts.mjs가 새 길과 건물의 크기·위치·재질을 정하고 district-scene.js가 이를 그립니다. 한강 수면의 위치와 자전거 이동 경로를 기준으로 상대 음량과 방향을 계산합니다. 빌드한 뒤 node field-test.cjs를 실행하면 현장 녹음 발췌 26개, 재질별 실제 이동 충돌, 강변과 자전거 소리 및 지도 연결을 검사합니다.

ride-audio.js는 놀이기구별 음악을, resident-audio.json은 주민 네 명의 동물 의성어을 제공합니다. node sound-route-test.cjs로 집 앞 종소리의 반복, 주민 음성, 수달 녹음과 네 놀이기구의 음악을 검사합니다.

## 라운드와 안내견
round.mjs가 자전거와 공의 위치, 충돌 후 보호 시간, 안내견 획득과 보행 경로를 계산합니다. scenery-detail.js는 한강 강변과 실내 놀이관의 건축 요소를 그립니다. node round-test.mjs와 node round-flow.cjs로 세 번의 충돌, 라운드 재시작, 안내견의 길 찾기와 동물원 주민 단서를 검사할 수 있습니다. 기존 저장의 이전 아이템은 사용 메뉴로 접근할 수 있습니다.

아이템은 두 출발점에서 모두 최소 12미터의 도보 거리를 확보해 배치합니다. garden-court.js는 야외정원의 화단, 연못, 온실 앞 장식과 롤러코스터를 그립니다. node moving-sound-test.cjs는 두 장애물의 녹음 연결, 거리별 음량 및 좌우 위치를 실제 Web Audio 노드에서 검사합니다.

street-front.js가 보행자 시점의 창 안쪽 진열 공간, 외벽 재질, 보호자 집과 하늘을 그립니다. node street-view-test.cjs는 기존 판 복구, 수풀 접촉 및 현관 접근을 검사합니다.
