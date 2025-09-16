# 🎬 Video Player SDK

> 현대적이고 확장 가능한 비디오 플레이어 SDK  
> Video.js와 HLS.js를 기반으로 한 강력한 HLS 스트리밍 지원

[![npm version](https://badge.fury.io/js/video-player-sdk.svg)](https://badge.fury.io/js/video-player-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

## ✨ 주요 기능

- 📺 **다양한 형식 지원**: MP4, WebM, HLS(.m3u8) 스트리밍
- 📱 **반응형 디자인**: 모바일과 데스크톱 환경 모두 지원
- 🔧 **완전한 커스터마이징**: 테마, 컨트롤, 레이아웃 자유자재로 변경
- 🌐 **브라우저 호환성**: 모든 모던 브라우저에서 동작
- ⚡ **고성능**: 네이티브 HLS 지원 및 HLS.js 폴백
- ♿ **접근성**: WCAG 가이드라인 준수

## 🚀 빠른 시작

### 설치

```bash
npm install video-player-sdk
```

### 기본 사용법

```typescript
import { VideoPlayer } from 'video-player-sdk';

// 플레이어 생성
const player = new VideoPlayer({
  container: '#video-container',
  src: 'https://example.com/video.m3u8',
  autoplay: false,
  controls: true,
  responsive: true
});

// 이벤트 리스너 등록
player.on('ready', () => {
  console.log('플레이어가 준비되었습니다!');
});

player.on('play', () => {
  console.log('재생이 시작되었습니다.');
});

// 재생 시작
player.play();
```

### HTML에서 사용

```html
<!DOCTYPE html>
<html>
<head>
    <title>Video Player Demo</title>
</head>
<body>
    <div id="video-container"></div>
    
    <script type="module">
        import { VideoPlayer } from './node_modules/video-player-sdk/dist/index.js';
        
        const player = new VideoPlayer({
            container: '#video-container',
            src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            width: 800,
            height: 450,
            controls: true
        });
    </script>
</body>
</html>
```

## 📖 API 문서

### VideoPlayer 클래스

#### 생성자

```typescript
new VideoPlayer(options: VideoPlayerOptions)
```

#### 옵션

```typescript
interface VideoPlayerOptions {
  container: string | HTMLElement;    // 플레이어가 렌더링될 컨테이너
  src?: string;                      // 비디오 소스 URL
  type?: string;                     // 비디오 MIME 타입
  width?: number;                    // 플레이어 너비
  height?: number;                   // 플레이어 높이
  poster?: string;                   // 포스터 이미지 URL
  autoplay?: boolean;                // 자동 재생 (기본값: false)
  muted?: boolean;                   // 음소거 (기본값: false)
  controls?: boolean;                // 컨트롤 표시 (기본값: true)
  responsive?: boolean;              // 반응형 모드 (기본값: true)
  fluid?: boolean;                   // 유동적 크기 조절 (기본값: false)
  hlsConfig?: Partial<HlsConfig>;    // HLS.js 설정
  videojsOptions?: any;              // Video.js 추가 옵션
}
```

#### 주요 메서드

```typescript
// 재생 제어
player.play(): Promise<void>           // 재생 시작
player.pause(): void                   // 일시정지
player.currentTime(time?: number): number  // 현재 시간 설정/반환
player.duration(): number              // 전체 길이 반환

// 음향 제어
player.volume(vol?: number): number    // 음량 설정/반환 (0-1)
player.muted(muted?: boolean): boolean // 음소거 설정/반환

// 화면 제어
player.requestFullscreen(): void       // 전체화면 진입
player.exitFullscreen(): void          // 전체화면 종료

// 비디오 소스
player.src(source: string | object): void  // 소스 변경
player.poster(url?: string): string    // 포스터 설정/반환

// HLS 품질 제어
player.getQualityLevels(): QualityLevel[]  // 품질 레벨 목록
player.setQualityLevel(level: number): void // 품질 레벨 설정
player.setAutoQuality(auto: boolean): void  // 자동 품질 조절

// 상태 확인
player.buffered(): TimeRanges          // 버퍼링 정보
player.readyState(): number            // 재생 준비 상태
player.networkState(): number          // 네트워크 상태
player.error(): any                    // 에러 정보

// 이벤트
player.on(event: string, handler: Function): void    // 이벤트 리스너 등록
player.off(event: string, handler: Function): void   // 이벤트 리스너 제거

// 정리
player.dispose(): void                 // 플레이어 제거
```

#### 이벤트

```typescript
// 기본 이벤트
'ready'           // 플레이어 준비 완료
'play'            // 재생 시작
'pause'           // 일시정지
'ended'           // 재생 완료
'timeupdate'      // 재생 시간 업데이트
'durationchange'  // 길이 변경
'volumechange'    // 음량 변경
'seeking'         // 탐색 시작
'seeked'          // 탐색 완료
'waiting'         // 버퍼링 대기
'canplay'         // 재생 가능
'error'           // 에러 발생

// HLS 이벤트
'hlsManifestParsed'  // HLS 매니페스트 파싱 완료
'hlsLevelSwitched'   // HLS 품질 레벨 변경
'qualitychange'      // 품질 변경
```

## 🎨 스타일 커스터마이징

### Vanilla Extract 사용

```typescript
// styles.css.ts
import { style } from '@vanilla-extract/css';

export const customPlayerContainer = style({
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
});

// 사용법
import { customPlayerContainer } from './styles.css';

const player = new VideoPlayer({
  container: document.querySelector(`.${customPlayerContainer}`),
  // ... 기타 옵션
});
```

### CSS 변수 오버라이드

```css
.video-player-container {
  --vjs-primary-color: #ff6b35;
  --vjs-control-bar-height: 60px;
  --vjs-big-play-button-size: 80px;
}
```

## 📱 반응형 사용법

```typescript
const player = new VideoPlayer({
  container: '#video-container',
  src: 'video.m3u8',
  responsive: true,
  fluid: true,  // 컨테이너에 맞춰 크기 조절
});

// 또는 브레이크포인트별 설정
const isMobile = window.innerWidth < 768;

const player = new VideoPlayer({
  container: '#video-container',
  src: 'video.m3u8',
  width: isMobile ? 350 : 800,
  height: isMobile ? 200 : 450,
  controls: true,
  responsive: true,
});
```

## 🌐 HLS 스트리밍 최적화

```typescript
const player = new VideoPlayer({
  container: '#video-container',
  src: 'stream.m3u8',
  hlsConfig: {
    debug: false,
    enableWorker: true,           // 웹 워커 사용
    lowLatencyMode: true,         // 저지연 모드
    backBufferLength: 30,         // 백 버퍼 길이
    maxBufferLength: 30,          // 최대 버퍼 길이
    maxMaxBufferLength: 600,      // 최대 버퍼 상한
    startLevel: -1,               // 시작 품질 (-1: 자동)
  }
});

// 품질 레벨 수동 제어
player.on('hlsManifestParsed', () => {
  const levels = player.getQualityLevels();
  console.log('사용 가능한 품질:', levels);
  
  // 720p로 고정
  const hdLevel = levels.find(level => level.height === 720);
  if (hdLevel) {
    player.setQualityLevel(hdLevel.level);
  }
});
```

## 🔧 개발 환경 설정

### 요구사항

- Node.js 16.0.0 이상
- npm 7.0.0 이상

### 개발 서버 실행

```bash
# 의존성 설치
npm install

# 데모 페이지 실행
npm run demo

# 라이브러리 빌드
npm run build:lib

# 일반 빌드
npm run build

# 타입 체크
npm run type-check
```

### 프로젝트 구조

```
video-player/
├── src/                    # 소스 코드
│   ├── VideoPlayer.ts     # 메인 플레이어 클래스
│   ├── index.ts           # SDK 엔트리 포인트
│   ├── types/             # TypeScript 타입 정의
│   ├── utils/             # 유틸리티 함수들
│   └── styles/            # Vanilla Extract 스타일
├── demo/                   # 데모 페이지
│   ├── index.html
│   ├── main.js
│   └── styles.css.ts
├── dist/                   # 빌드 결과물
└── docs/                   # 문서
```

## 🌟 고급 사용법

### 멀티 플레이어 관리

```typescript
import { VideoPlayerSDK, createPlayer } from 'video-player-sdk';

// SDK 전역 설정
VideoPlayerSDK.getInstance().configure({
  debug: true,
  defaultHLSConfig: {
    enableWorker: true,
    lowLatencyMode: true,
  }
});

// 여러 플레이어 생성
const player1 = createPlayer({
  container: '#player1',
  src: 'video1.m3u8'
});

const player2 = createPlayer({
  container: '#player2', 
  src: 'video2.mp4'
});
```

### 커스텀 이벤트 처리

```typescript
const player = new VideoPlayer(options);

// 재생 시간 기반 이벤트
let lastQuarter = 0;

player.on('timeupdate', (currentTime) => {
  const duration = player.duration();
  const quarter = Math.floor((currentTime / duration) * 4);
  
  if (quarter > lastQuarter) {
    console.log(`${quarter * 25}% 재생 완료`);
    lastQuarter = quarter;
  }
});

// 에러 처리
player.on('error', (error) => {
  console.error('플레이어 에러:', error);
  
  // 에러 복구 시도
  if (error.code === 4) { // MEDIA_ERR_SRC_NOT_SUPPORTED
    // 다른 소스로 재시도
    player.src('fallback-video.mp4');
  }
});
```

### 플러그인 시스템

```typescript
// 커스텀 플러그인 예시
class QualityIndicatorPlugin {
  constructor(player) {
    this.player = player;
    this.init();
  }
  
  init() {
    const indicator = document.createElement('div');
    indicator.className = 'quality-indicator';
    
    this.player.on('qualitychange', (quality) => {
      indicator.textContent = quality.name;
    });
    
    // 플레이어 컨테이너에 추가
    this.player.container.appendChild(indicator);
  }
}

// 플러그인 사용
const player = new VideoPlayer(options);
new QualityIndicatorPlugin(player);
```

## 🐛 문제 해결

### 일반적인 문제들

#### HLS 재생이 안되는 경우

1. **CORS 설정 확인**
   ```
   Access-Control-Allow-Origin: *
   Access-Control-Allow-Methods: GET, HEAD, OPTIONS
   ```

2. **HTTPS 환경 확인**
   - 일부 브라우저에서는 HTTPS에서만 HLS 재생 가능

3. **브라우저 지원 확인**
   ```typescript
   import { checkBrowserSupport } from 'video-player-sdk';
   
   const support = checkBrowserSupport();
   console.log(support); // { hls: true, mp4: true, ... }
   ```

#### 성능 최적화

```typescript
// 메모리 사용량 최적화
const player = new VideoPlayer({
  // ...options,
  hlsConfig: {
    maxBufferLength: 30,        // 버퍼 길이 조절
    maxMaxBufferLength: 60,     // 최대 버퍼 제한
    enableWorker: true,         // 웹 워커 사용
  }
});

// 사용 후 정리
window.addEventListener('beforeunload', () => {
  player.dispose();
});
```




