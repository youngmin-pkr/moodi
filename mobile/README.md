# MOODI · Expo 앱

루트의 웹앱(`index.html`, `style.css`, `app.js`)을 Expo(React Native) WebView 안에서 실행하는 앱입니다. 웹앱과 기능·디자인이 같습니다.

## Expo Go로 확인하기

1. 휴대폰에 **Expo Go** 앱을 설치합니다 (App Store / Play Store).
2. 컴퓨터에서 이 저장소를 받고 아래를 실행합니다.

```bash
cd mobile
npm install
npx expo start
```

3. 터미널에 나온 QR 코드를 휴대폰으로 스캔합니다. iOS는 기본 카메라, Android는 Expo Go 앱의 QR 스캔을 사용합니다.
4. 컴퓨터와 휴대폰이 같은 Wi-Fi가 아니면 `npx expo start --tunnel` 로 실행합니다.

## 웹앱을 고친 뒤

루트의 `app.js`, `style.css`, `index.html`을 수정한 뒤 `npm run build:web`(또는 `npm start`)을 실행하면 `src/moodiHtml.js`가 다시 만들어집니다. 이 파일은 자동 생성 파일이라 직접 수정하지 않습니다.

## 네이티브 연결 부분

- **기록 저장**: WebView의 localStorage 내용을 AsyncStorage에도 복제해, 앱을 다시 켜도 기록이 유지되도록 했습니다.
- **기록 백업**: 파일 다운로드 대신 공유 시트(`Share`)로 JSON을 내보냅니다.
- **상태바/배경**: 웹앱의 다크 모드 설정에 맞춰 상태바와 배경색이 바뀝니다.
- 사진 첨부는 WebView의 파일 선택(카메라/앨범)을 사용합니다.
