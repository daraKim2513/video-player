# 📚 Video Player SDK API 문서

## 목차

- [VideoPlayer 클래스](#videoplayer-클래스)
- [VideoPlayerOptions](#videoplayeroptions)
- [이벤트 시스템](#이벤트-시스템)
- [HLS 관련 API](#hls-관련-api)
- [유틸리티 함수](#유틸리티-함수)
- [SDK 관리](#sdk-관리)

## VideoPlayer 클래스

### 생성자

```typescript
constructor(options: VideoPlayerOptions)
```

비디오 플레이어 인스턴스를 생성합니다.

**매개변수:**
- `options`: 플레이어 설정 옵션

**예시:**
```typescript
const player = new VideoPlayer({
  container: '#video-container',
  src: 'https://example.com/video.m3u8',
  controls: true,
  autoplay: false
});
```

### 재생 제어 메서드

#### `play(): Promise<void>`

비디오 재생을 시작합니다.

```typescript
try {
  await player.play();
  console.log('재생이 시작되었습니다.');
} catch (error) {
  console.error('재생 실패:', error);
}
```

#### `pause(): void`

비디오 재생을 일시정지합니다.

```typescript
player.pause();
```

#### `currentTime(time?: number): number`

현재 재생 시간을 설정하거나 반환합니다.

**매개변수:**
- `time` (선택사항): 설정할 시간 (초 단위)

**반환값:** 현재 재생 시간 (초 단위)

```typescript
// 현재 시간 가져오기
const currentTime = player.currentTime();

// 특정 시간으로 이동
player.currentTime(120); // 2분으로 이동
```

#### `duration(): number`

비디오의 전체 길이를 반환합니다.

**반환값:** 전체 길이 (초 단위)

```typescript
const duration = player.duration();
console.log(`비디오 길이: ${duration}초`);
```

### 음향 제어 메서드

#### `volume(vol?: number): number`

음량을 설정하거나 반환합니다.

**매개변수:**
- `vol` (선택사항): 설정할 음량 (0.0 - 1.0)

**반환값:** 현재 음량 (0.0 - 1.0)

```typescript
// 현재 음량 가져오기
const currentVolume = player.volume();

// 음량 설정 (50%)
player.volume(0.5);
```

#### `muted(muted?: boolean): boolean`

음소거 상태를 설정하거나 반환합니다.

**매개변수:**
- `muted` (선택사항): 음소거 여부

**반환값:** 현재 음소거 상태

```typescript
// 음소거 토글
const isMuted = player.muted();
player.muted(!isMuted);
```

### 화면 제어 메서드

#### `requestFullscreen(): void`

전체화면 모드로 전환합니다.

```typescript
player.requestFullscreen();
```

#### `exitFullscreen(): void`

전체화면 모드를 종료합니다.

```typescript
player.exitFullscreen();
```

### 비디오 소스 관리

#### `src(source: string | SourceObject[]): void`

비디오 소스를 변경합니다.

**매개변수:**
- `source`: 비디오 URL 또는 소스 객체 배열

```typescript
// 단일 소스
player.src('https://example.com/new-video.mp4');

// 다중 소스
player.src([
  { src: 'video.mp4', type: 'video/mp4' },
  { src: 'video.webm', type: 'video/webm' },
  { src: 'video.m3u8', type: 'application/x-mpegURL' }
]);
```

#### `poster(url?: string): string`

포스터 이미지를 설정하거나 반환합니다.

**매개변수:**
- `url` (선택사항): 포스터 이미지 URL

**반환값:** 현재 포스터 URL

```typescript
// 포스터 설정
player.poster('https://example.com/poster.jpg');

// 현재 포스터 가져오기
const posterUrl = player.poster();
```

### 상태 확인 메서드

#### `buffered(): TimeRanges`

버퍼링된 시간 범위를 반환합니다.

```typescript
const buffered = player.buffered();
for (let i = 0; i < buffered.length; i++) {
  console.log(`버퍼 범위 ${i}: ${buffered.start(i)} - ${buffered.end(i)}`);
}
```

#### `readyState(): number`

재생 준비 상태를 반환합니다.

**반환값:**
- `0`: HAVE_NOTHING
- `1`: HAVE_METADATA
- `2`: HAVE_CURRENT_DATA
- `3`: HAVE_FUTURE_DATA
- `4`: HAVE_ENOUGH_DATA

```typescript
const readyState = player.readyState();
if (readyState >= 3) {
  console.log('재생 가능한 상태입니다.');
}
```

#### `networkState(): number`

네트워크 상태를 반환합니다.

**반환값:**
- `0`: NETWORK_EMPTY
- `1`: NETWORK_IDLE
- `2`: NETWORK_LOADING
- `3`: NETWORK_NO_SOURCE

#### `error(): MediaError | null`

에러 정보를 반환합니다.

```typescript
const error = player.error();
if (error) {
  console.error('플레이어 에러:', error.message);
}
```

### HLS 관련 메서드

#### `getQualityLevels(): QualityLevel[]`

사용 가능한 품질 레벨 목록을 반환합니다.

**반환값:** 품질 레벨 배열

```typescript
const qualities = player.getQualityLevels();
qualities.forEach((quality, index) => {
  console.log(`품질 ${index}: ${quality.name} (${quality.width}x${quality.height})`);
});
```

#### `setQualityLevel(level: number): void`

특정 품질 레벨로 설정합니다.

**매개변수:**
- `level`: 품질 레벨 인덱스

```typescript
// 최고 품질로 설정
const qualities = player.getQualityLevels();
if (qualities.length > 0) {
  player.setQualityLevel(qualities.length - 1);
}
```

#### `setAutoQuality(auto: boolean): void`

자동 품질 조절을 활성화/비활성화합니다.

**매개변수:**
- `auto`: 자동 품질 조절 여부

```typescript
// 자동 품질 조절 활성화
player.setAutoQuality(true);

// 수동 품질 조절로 변경
player.setAutoQuality(false);
player.setQualityLevel(2); // 특정 품질로 고정
```

### 이벤트 관리

#### `on<K extends VideoPlayerEventType>(event: K, handler: VideoPlayerEvents[K]): void`

이벤트 리스너를 등록합니다.

**매개변수:**
- `event`: 이벤트 이름
- `handler`: 이벤트 핸들러 함수

```typescript
player.on('play', () => {
  console.log('재생이 시작되었습니다.');
});

player.on('timeupdate', (currentTime) => {
  console.log(`현재 시간: ${currentTime}초`);
});

player.on('error', (error) => {
  console.error('에러 발생:', error);
});
```

#### `off<K extends VideoPlayerEventType>(event: K, handler: VideoPlayerEvents[K]): void`

이벤트 리스너를 제거합니다.

**매개변수:**
- `event`: 이벤트 이름
- `handler`: 제거할 이벤트 핸들러 함수

```typescript
const playHandler = () => console.log('재생 시작');

// 리스너 등록
player.on('play', playHandler);

// 리스너 제거
player.off('play', playHandler);
```

### 정리

#### `dispose(): void`

플레이어를 완전히 제거하고 리소스를 정리합니다.

```typescript
// 페이지 언로드 시 정리
window.addEventListener('beforeunload', () => {
  player.dispose();
});
```

## VideoPlayerOptions

```typescript
interface VideoPlayerOptions {
  // 필수 옵션
  container: string | HTMLElement;

  // 비디오 소스
  src?: string;
  type?: string;
  poster?: string;

  // 크기 설정
  width?: number;
  height?: number;
  responsive?: boolean;
  fluid?: boolean;

  // 재생 설정
  autoplay?: boolean;
  muted?: boolean;
  controls?: boolean;

  // HLS 설정
  hlsConfig?: Partial<HlsConfig>;

  // Video.js 설정
  videojsOptions?: any;
}
```

### 옵션 상세 설명

#### `container: string | HTMLElement`
플레이어가 렌더링될 컨테이너 요소를 지정합니다.

```typescript
// CSS 선택자 사용
container: '#video-player'

// DOM 요소 직접 전달
container: document.getElementById('video-player')
```

#### `responsive: boolean` (기본값: `true`)
반응형 모드를 활성화합니다. 컨테이너 크기에 맞춰 플레이어 크기가 조절됩니다.

#### `fluid: boolean` (기본값: `false`)
유동적 크기 조절을 활성화합니다. 16:9 비율을 유지하며 컨테이너 너비에 맞춰 높이가 자동 조절됩니다.

#### `hlsConfig: Partial<HlsConfig>`
HLS.js 라이브러리 설정을 커스터마이징합니다.

```typescript
hlsConfig: {
  debug: false,                 // 디버그 로그
  enableWorker: true,           // 웹 워커 사용
  lowLatencyMode: false,        // 저지연 모드
  backBufferLength: 30,         // 백 버퍼 길이 (초)
  maxBufferLength: 30,          // 최대 버퍼 길이 (초)
  maxMaxBufferLength: 600,      // 버퍼 상한선 (초)
  startLevel: -1,               // 시작 품질 레벨 (-1: 자동)
  capLevelToPlayerSize: true,   // 플레이어 크기에 맞춰 품질 제한
}
```

## 이벤트 시스템

### 기본 비디오 이벤트

| 이벤트 | 설명 | 매개변수 |
|--------|------|----------|
| `ready` | 플레이어 초기화 완료 | 없음 |
| `play` | 재생 시작 | 없음 |
| `pause` | 일시정지 | 없음 |
| `ended` | 재생 완료 | 없음 |
| `timeupdate` | 재생 시간 업데이트 | `currentTime: number` |
| `durationchange` | 비디오 길이 변경 | `duration: number` |
| `volumechange` | 음량 변경 | `volume: number, muted: boolean` |
| `seeking` | 탐색 시작 | 없음 |
| `seeked` | 탐색 완료 | 없음 |
| `waiting` | 버퍼링 대기 | 없음 |
| `canplay` | 재생 가능 상태 | 없음 |
| `canplaythrough` | 끊김 없이 재생 가능 | 없음 |
| `loadstart` | 로딩 시작 | 없음 |
| `loadeddata` | 데이터 로드 완료 | 없음 |
| `loadedmetadata` | 메타데이터 로드 완료 | 없음 |
| `progress` | 다운로드 진행 | 없음 |
| `error` | 에러 발생 | `error: MediaError` |

### HLS 이벤트

| 이벤트 | 설명 | 매개변수 |
|--------|------|----------|
| `hlsManifestParsed` | HLS 매니페스트 파싱 완료 | `event: any, data: any` |
| `hlsLevelSwitched` | 품질 레벨 변경 | `event: any, data: any` |
| `hlsFragParsingError` | HLS 프래그먼트 파싱 에러 | `event: any, data: any` |
| `qualitychange` | 품질 변경 | `quality: QualityLevel` |

### 이벤트 사용 예시

```typescript
const player = new VideoPlayer(options);

// 플레이어 준비 완료
player.on('ready', () => {
  console.log('플레이어가 준비되었습니다.');
  
  // 품질 레벨 정보 출력
  const qualities = player.getQualityLevels();
  console.log('사용 가능한 품질:', qualities);
});

// 재생 진행 상황 추적
player.on('timeupdate', (currentTime) => {
  const duration = player.duration();
  const progress = (currentTime / duration) * 100;
  console.log(`재생 진행률: ${progress.toFixed(1)}%`);
});

// 품질 변경 감지
player.on('qualitychange', (quality) => {
  console.log(`품질 변경: ${quality.name}`);
});

// 에러 처리
player.on('error', (error) => {
  console.error('플레이어 에러:', error);
  
  // 에러 복구 시도
  if (error.code === 4) { // MEDIA_ERR_SRC_NOT_SUPPORTED
    console.log('지원되지 않는 형식입니다. 대체 소스로 재시도합니다.');
    player.src('fallback-video.mp4');
  }
});

// HLS 매니페스트 파싱 완료
player.on('hlsManifestParsed', (event, data) => {
  console.log('HLS 매니페스트 파싱 완료:', data);
  console.log(`품질 레벨 수: ${data.levels.length}`);
});
```

## HLS 관련 API

### QualityLevel 인터페이스

```typescript
interface QualityLevel {
  height: number;       // 세로 해상도
  width: number;        // 가로 해상도
  bitrate: number;      // 비트레이트 (bps)
  level: number;        // 레벨 인덱스
  name: string;         // 품질 이름 (예: "1080p", "720p")
}
```

### HLS 품질 관리 예시

```typescript
const player = new VideoPlayer({
  container: '#video-player',
  src: 'stream.m3u8',
  hlsConfig: {
    startLevel: -1,  // 자동 품질로 시작
    capLevelToPlayerSize: true
  }
});

player.on('hlsManifestParsed', () => {
  const qualities = player.getQualityLevels();
  
  // 품질 선택 UI 생성
  const qualitySelect = document.createElement('select');
  
  // 자동 품질 옵션 추가
  const autoOption = document.createElement('option');
  autoOption.value = 'auto';
  autoOption.textContent = '자동';
  qualitySelect.appendChild(autoOption);
  
  // 각 품질 레벨 옵션 추가
  qualities.forEach((quality, index) => {
    const option = document.createElement('option');
    option.value = index.toString();
    option.textContent = quality.name;
    qualitySelect.appendChild(option);
  });
  
  // 품질 변경 이벤트 처리
  qualitySelect.addEventListener('change', (e) => {
    const value = e.target.value;
    
    if (value === 'auto') {
      player.setAutoQuality(true);
    } else {
      player.setAutoQuality(false);
      player.setQualityLevel(parseInt(value));
    }
  });
  
  document.body.appendChild(qualitySelect);
});

// 현재 품질 표시
player.on('qualitychange', (quality) => {
  const indicator = document.getElementById('quality-indicator');
  if (indicator) {
    indicator.textContent = quality.name;
  }
});
```

## 유틸리티 함수

### `checkBrowserSupport(): BrowserSupport`

브라우저의 비디오 형식 지원 여부를 확인합니다.

```typescript
import { checkBrowserSupport } from 'video-player-sdk';

const support = checkBrowserSupport();
console.log(support);
// {
//   videojs: true,
//   hls: true,
//   nativeHLS: false,
//   webm: true,
//   mp4: true
// }

if (!support.hls) {
  console.warn('HLS가 지원되지 않습니다.');
}
```

### `formatTime(seconds: number): string`

초 단위 시간을 "MM:SS" 형식으로 변환합니다.

```typescript
import { formatTime } from 'video-player-sdk';

console.log(formatTime(125)); // "02:05"
console.log(formatTime(3661)); // "61:01"
```

### `formatBitrate(bitrate: number): string`

비트레이트를 읽기 쉬운 형식으로 변환합니다.

```typescript
import { formatBitrate } from 'video-player-sdk';

console.log(formatBitrate(1000000)); // "1.0 Mbps"
console.log(formatBitrate(500000));  // "500 Kbps"
```

### `isHLSUrl(url: string): boolean`

URL이 HLS 스트림인지 확인합니다.

```typescript
import { isHLSUrl } from 'video-player-sdk';

console.log(isHLSUrl('stream.m3u8')); // true
console.log(isHLSUrl('video.mp4'));   // false
```

### `getQualityLabel(width: number, height: number, bitrate: number): string`

해상도와 비트레이트를 기반으로 품질 라벨을 생성합니다.

```typescript
import { getQualityLabel } from 'video-player-sdk';

console.log(getQualityLabel(1920, 1080, 5000000)); // "1080p"
console.log(getQualityLabel(1280, 720, 3000000));  // "720p"
```

## SDK 관리

### VideoPlayerSDK 클래스

전역 SDK 설정을 관리하는 싱글톤 클래스입니다.

```typescript
import { VideoPlayerSDK } from 'video-player-sdk';

const sdk = VideoPlayerSDK.getInstance();

// 전역 설정
sdk.configure({
  debug: true,
  defaultHLSConfig: {
    enableWorker: true,
    lowLatencyMode: true
  },
  defaultVideojsOptions: {
    language: 'ko'
  }
});

// 플레이어 생성 (전역 설정이 자동 적용됨)
const player = sdk.createPlayer({
  container: '#video-player',
  src: 'stream.m3u8'
});
```

### `createPlayer(options: VideoPlayerOptions): VideoPlayer`

편의 함수로 플레이어를 생성합니다.

```typescript
import { createPlayer } from 'video-player-sdk';

const player = createPlayer({
  container: '#video-player',
  src: 'video.mp4',
  controls: true
});
```

### `configure(config: SDKConfig): void`

SDK 전역 설정을 변경합니다.

```typescript
import { configure } from 'video-player-sdk';

configure({
  debug: process.env.NODE_ENV === 'development',
  defaultHLSConfig: {
    debug: false,
    enableWorker: true
  }
});
```

## 상수

### `SUPPORTED_FORMATS`

지원되는 비디오 형식 목록입니다.

```typescript
import { SUPPORTED_FORMATS } from 'video-player-sdk';

console.log(SUPPORTED_FORMATS);
// {
//   HLS: ['m3u8', 'application/x-mpegURL', 'application/vnd.apple.mpegurl'],
//   MP4: ['mp4', 'video/mp4'],
//   WEBM: ['webm', 'video/webm'],
//   OGV: ['ogv', 'video/ogg']
// }
```

### `EVENTS`

이벤트 이름 상수입니다.

```typescript
import { EVENTS } from 'video-player-sdk';

player.on(EVENTS.PLAY, () => {
  console.log('재생 시작');
});

player.on(EVENTS.TIME_UPDATE, (currentTime) => {
  console.log(`현재 시간: ${currentTime}`);
});
```
