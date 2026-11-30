import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Share, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import moodiHtml from './src/moodiHtml';

const STORE_KEY = 'moodi.localStorage.v1';
const LIGHT_BG = '#faf7ff';
const DARK_BG = '#17131f';

// 웹앱의 localStorage 를 AsyncStorage 에 복제해 두는 브리지입니다.
// WebView 의 localStorage 가 앱 재시작 때 비워지는 경우가 있어, 기록을 네이티브 저장소에도 보관합니다.
function bridgeScript(seed) {
  return `(function(){
    try {
      var seed = JSON.parse(${JSON.stringify(JSON.stringify(seed))});
      for (var k in seed) { try { localStorage.setItem(k, seed[k]); } catch (e) {} }
      var set = Storage.prototype.setItem, remove = Storage.prototype.removeItem, clear = Storage.prototype.clear;
      var post = function (m) { window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
      Storage.prototype.setItem = function (k, v) { set.call(this, k, v); if (this === window.localStorage) post({ type: 'storage', op: 'set', key: String(k), value: String(v) }); };
      Storage.prototype.removeItem = function (k) { remove.call(this, k); if (this === window.localStorage) post({ type: 'storage', op: 'remove', key: String(k) }); };
      Storage.prototype.clear = function () { clear.call(this); if (this === window.localStorage) post({ type: 'storage', op: 'clear' }); };
    } catch (e) {}
    true;
  })();`;
}

function Moodi() {
  const insets = useSafeAreaInsets();
  const [seed, setSeed] = useState(null);
  const [dark, setDark] = useState(false);
  const store = useRef({});
  const timer = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then(raw => {
        try { store.current = raw ? JSON.parse(raw) || {} : {}; } catch { store.current = {}; }
      })
      .catch(() => { store.current = {}; })
      .finally(() => setSeed({ ...store.current }));
  }, []);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      AsyncStorage.setItem(STORE_KEY, JSON.stringify(store.current)).catch(() => {});
    }, 300);
  }, []);

  const onMessage = useCallback(event => {
    let msg;
    try { msg = JSON.parse(event.nativeEvent.data); } catch { return; }
    if (msg.type === 'storage') {
      if (msg.op === 'set') store.current[msg.key] = msg.value;
      else if (msg.op === 'remove') delete store.current[msg.key];
      else if (msg.op === 'clear') store.current = {};
      flush();
    } else if (msg.type === 'theme') {
      setDark(!!msg.dark);
    } else if (msg.type === 'export') {
      // 파일 다운로드 대신 공유 시트로 백업 JSON 을 내보냅니다.
      Share.share({ title: msg.name, message: msg.text }).catch(() => {});
    }
  }, [flush]);

  // seed 가 확정된 뒤에만 WebView 를 만들어, 한 번 주입된 스크립트가 바뀌지 않게 합니다.
  const source = useMemo(() => ({ html: moodiHtml, baseUrl: 'https://moodi.local/' }), []);
  const injected = useMemo(() => (seed ? bridgeScript(seed) : ''), [seed]);
  const bg = dark ? DARK_BG : LIGHT_BG;

  return (
    <View style={[styles.container, { backgroundColor: bg, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {seed ? (
        <WebView
          style={[styles.web, { backgroundColor: bg }]}
          source={source}
          originWhitelist={['*']}
          injectedJavaScriptBeforeContentLoaded={injected}
          onMessage={onMessage}
          domStorageEnabled
          javaScriptEnabled
          bounces={false}
          overScrollMode="never"
          setSupportMultipleWindows={false}
          hideKeyboardAccessoryView
          allowsInlineMediaPlayback
          webviewDebuggingEnabled={__DEV__}
          onShouldStartLoadWithRequest={req => req.url.startsWith('https://moodi.local') || req.url.startsWith('about:') || req.url.startsWith('data:')}
        />
      ) : (
        <ActivityIndicator style={styles.loader} color="#7c61ce" />
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Moodi />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  web: { flex: 1 },
  loader: { flex: 1 },
});
