# 🎯 Video Player SDK 사용 예시

이 문서는 Video Player SDK의 다양한 사용 사례와 실제 구현 예시를 제공합니다.

## 목차

- [기본 사용법](#기본-사용법)
- [React 통합](#react-통합)
- [Vue.js 통합](#vuejs-통합)
- [고급 HLS 설정](#고급-hls-설정)
- [커스텀 컨트롤](#커스텀-컨트롤)
- [반응형 플레이어](#반응형-플레이어)
- [멀티 플레이어](#멀티-플레이어)
- [플러그인 시스템](#플러그인-시스템)
- [에러 처리](#에러-처리)
- [성능 최적화](#성능-최적화)

## 기본 사용법

### 1. 간단한 MP4 플레이어

```html
<!DOCTYPE html>
<html>
<head>
    <title>Basic Video Player</title>
</head>
<body>
    <div id="video-container"></div>
    
    <script type="module">
        import { VideoPlayer } from 'video-player-sdk';
        
        const player = new VideoPlayer({
            container: '#video-container',
            src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            width: 800,
            height: 450,
            controls: true,
            poster: 'https://example.com/poster.jpg'
        });
        
        player.on('ready', () => {
            console.log('플레이어 준비 완료!');
        });
    </script>
</body>
</html>
```

### 2. HLS 스트리밍 플레이어

```javascript
import { VideoPlayer } from 'video-player-sdk';

const player = new VideoPlayer({
    container: '#hls-player',
    src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    autoplay: false,
    muted: false,
    controls: true,
    responsive: true,
    hlsConfig: {
        debug: false,
        enableWorker: true,
        lowLatencyMode: true,
        startLevel: -1  // 자동 품질
    }
});

// HLS 특화 이벤트 처리
player.on('hlsManifestParsed', (event, data) => {
    console.log('HLS 매니페스트 로드됨:', data.levels.length, '개 품질');
});

player.on('qualitychange', (quality) => {
    console.log('품질 변경:', quality.name);
});
```

## React 통합

### 1. React Hook으로 플레이어 관리

```tsx
import React, { useEffect, useRef, useState } from 'react';
import { VideoPlayer } from 'video-player-sdk';

interface VideoPlayerProps {
    src: string;
    poster?: string;
    autoplay?: boolean;
    controls?: boolean;
}

const VideoPlayerComponent: React.FC<VideoPlayerProps> = ({
    src,
    poster,
    autoplay = false,
    controls = true
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<VideoPlayer | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        if (containerRef.current) {
            // 플레이어 생성
            playerRef.current = new VideoPlayer({
                container: containerRef.current,
                src,
                poster,
                autoplay,
                controls,
                responsive: true,
                width: 800,
                height: 450
            });

            const player = playerRef.current;

            // 이벤트 리스너 등록
            player.on('ready', () => {
                setIsReady(true);
            });

            player.on('timeupdate', (time) => {
                setCurrentTime(time);
            });

            player.on('durationchange', (dur) => {
                setDuration(dur);
            });

            player.on('error', (error) => {
                console.error('Video Player Error:', error);
            });
        }

        // 정리 함수
        return () => {
            if (playerRef.current) {
                playerRef.current.dispose();
                playerRef.current = null;
            }
        };
    }, [src, poster, autoplay, controls]);

    const handlePlay = () => {
        playerRef.current?.play();
    };

    const handlePause = () => {
        playerRef.current?.pause();
    };

    const handleSeek = (time: number) => {
        playerRef.current?.currentTime(time);
    };

    return (
        <div className="video-player-wrapper">
            <div ref={containerRef} />
            
            {isReady && (
                <div className="custom-controls">
                    <button onClick={handlePlay}>재생</button>
                    <button onClick={handlePause}>일시정지</button>
                    <input
                        type="range"
                        min={0}
                        max={duration}
                        value={currentTime}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                    />
                    <span>{Math.floor(currentTime)} / {Math.floor(duration)}</span>
                </div>
            )}
        </div>
    );
};

export default VideoPlayerComponent;
```

### 2. React Context로 멀티 플레이어 관리

```tsx
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { VideoPlayer } from 'video-player-sdk';

interface PlayerState {
    [playerId: string]: {
        player: VideoPlayer;
        isPlaying: boolean;
        currentTime: number;
        duration: number;
    };
}

interface PlayerContextType {
    players: PlayerState;
    createPlayer: (id: string, options: any) => void;
    removePlayer: (id: string) => void;
    playPlayer: (id: string) => void;
    pausePlayer: (id: string) => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

const playerReducer = (state: PlayerState, action: any): PlayerState => {
    switch (action.type) {
        case 'CREATE_PLAYER':
            return {
                ...state,
                [action.id]: {
                    player: action.player,
                    isPlaying: false,
                    currentTime: 0,
                    duration: 0
                }
            };
        case 'REMOVE_PLAYER':
            const { [action.id]: removed, ...rest } = state;
            removed?.player.dispose();
            return rest;
        case 'UPDATE_PLAYER':
            return {
                ...state,
                [action.id]: {
                    ...state[action.id],
                    ...action.updates
                }
            };
        default:
            return state;
    }
};

export const PlayerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [players, dispatch] = useReducer(playerReducer, {});

    const createPlayer = (id: string, options: any) => {
        const player = new VideoPlayer(options);
        
        player.on('play', () => {
            dispatch({ type: 'UPDATE_PLAYER', id, updates: { isPlaying: true } });
        });
        
        player.on('pause', () => {
            dispatch({ type: 'UPDATE_PLAYER', id, updates: { isPlaying: false } });
        });
        
        player.on('timeupdate', (currentTime: number) => {
            dispatch({ type: 'UPDATE_PLAYER', id, updates: { currentTime } });
        });
        
        player.on('durationchange', (duration: number) => {
            dispatch({ type: 'UPDATE_PLAYER', id, updates: { duration } });
        });

        dispatch({ type: 'CREATE_PLAYER', id, player });
    };

    const removePlayer = (id: string) => {
        dispatch({ type: 'REMOVE_PLAYER', id });
    };

    const playPlayer = (id: string) => {
        players[id]?.player.play();
    };

    const pausePlayer = (id: string) => {
        players[id]?.player.pause();
    };

    return (
        <PlayerContext.Provider value={{
            players,
            createPlayer,
            removePlayer,
            playPlayer,
            pausePlayer
        }}>
            {children}
        </PlayerContext.Provider>
    );
};

export const usePlayer = () => {
    const context = useContext(PlayerContext);
    if (!context) {
        throw new Error('usePlayer must be used within PlayerProvider');
    }
    return context;
};
```

## Vue.js 통합

### 1. Vue 3 Composition API

```vue
<template>
  <div class="video-player-container">
    <div ref="videoContainer"></div>
    
    <div v-if="isReady" class="player-info">
      <p>재생 시간: {{ formatTime(currentTime) }} / {{ formatTime(duration) }}</p>
      <p>상태: {{ isPlaying ? '재생 중' : '일시정지' }}</p>
      <p>음량: {{ Math.round(volume * 100) }}%</p>
    </div>
    
    <div class="custom-controls">
      <button @click="togglePlay">{{ isPlaying ? '일시정지' : '재생' }}</button>
      <button @click="toggleMute">{{ isMuted ? '음소거 해제' : '음소거' }}</button>
      <input 
        type="range" 
        :min="0" 
        :max="1" 
        :step="0.1" 
        v-model="volume"
        @input="setVolume"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { VideoPlayer } from 'video-player-sdk';

interface Props {
  src: string;
  poster?: string;
  autoplay?: boolean;
  controls?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  autoplay: false,
  controls: true
});

const videoContainer = ref<HTMLDivElement>();
const player = ref<VideoPlayer>();
const isReady = ref(false);
const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const volume = ref(1);
const isMuted = ref(false);

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const initPlayer = () => {
  if (videoContainer.value) {
    player.value = new VideoPlayer({
      container: videoContainer.value,
      src: props.src,
      poster: props.poster,
      autoplay: props.autoplay,
      controls: props.controls,
      responsive: true
    });

    // 이벤트 바인딩
    player.value.on('ready', () => {
      isReady.value = true;
    });

    player.value.on('play', () => {
      isPlaying.value = true;
    });

    player.value.on('pause', () => {
      isPlaying.value = false;
    });

    player.value.on('timeupdate', (time) => {
      currentTime.value = time;
    });

    player.value.on('durationchange', (dur) => {
      duration.value = dur;
    });

    player.value.on('volumechange', (vol, muted) => {
      volume.value = vol;
      isMuted.value = muted;
    });
  }
};

const togglePlay = () => {
  if (isPlaying.value) {
    player.value?.pause();
  } else {
    player.value?.play();
  }
};

const toggleMute = () => {
  player.value?.muted(!isMuted.value);
};

const setVolume = () => {
  player.value?.volume(volume.value);
};

// src 변경 감지
watch(() => props.src, (newSrc) => {
  if (player.value && newSrc) {
    player.value.src(newSrc);
  }
});

onMounted(() => {
  initPlayer();
});

onUnmounted(() => {
  player.value?.dispose();
});
</script>

<style scoped>
.video-player-container {
  max-width: 800px;
  margin: 0 auto;
}

.player-info {
  padding: 10px;
  background: #f5f5f5;
  margin: 10px 0;
}

.custom-controls {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px;
}

.custom-controls button {
  padding: 8px 16px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.custom-controls input[type="range"] {
  flex: 1;
  max-width: 200px;
}
</style>
```

## 고급 HLS 설정

### 1. 적응형 비트레이트 스트리밍

```javascript
import { VideoPlayer } from 'video-player-sdk';

const player = new VideoPlayer({
    container: '#adaptive-player',
    src: 'https://example.com/adaptive.m3u8',
    hlsConfig: {
        // 초기 설정
        startLevel: -1,                    // 자동 시작 레벨
        capLevelToPlayerSize: true,        // 플레이어 크기에 맞춰 품질 제한
        
        // 버퍼 관리
        maxBufferLength: 30,               // 최대 버퍼 길이 (초)
        maxMaxBufferLength: 600,           // 버퍼 상한선 (초)
        maxBufferSize: 60 * 1000 * 1000,   // 최대 버퍼 크기 (바이트)
        maxBufferHole: 0.5,                // 버퍼 홀 허용 크기
        
        // 네트워크 적응
        abrEwmaFastLive: 3.0,              // 빠른 대역폭 추정 가중치
        abrEwmaSlowLive: 9.0,              // 느린 대역폭 추정 가중치
        abrEwmaFastVoD: 3.0,               // VoD 빠른 추정 가중치
        abrEwmaSlowVoD: 9.0,               // VoD 느린 추정 가중치
        abrEwmaDefaultEstimate: 500000,    // 기본 대역폭 추정값
        
        // 세그먼트 관리
        lowLatencyMode: false,             // 저지연 모드
        backBufferLength: 30,              // 백 버퍼 유지 시간
        
        // 에러 복구
        fragLoadingTimeOut: 20000,         // 세그먼트 로딩 타임아웃
        manifestLoadingTimeOut: 10000,     // 매니페스트 로딩 타임아웃
        fragLoadingMaxRetry: 3,            // 세그먼트 재시도 횟수
        manifestLoadingMaxRetry: 1,        // 매니페스트 재시도 횟수
        
        // 성능 최적화
        enableWorker: true,                // 웹 워커 사용
        enableSoftwareAES: true,           // 소프트웨어 AES 복호화
        enableCEA708Captions: true,        // CEA-708 자막 지원
    }
});

// 네트워크 상태 모니터링
player.on('hlsLevelSwitched', (event, data) => {
    const level = data.level;
    const quality = player.getQualityLevels()[level];
    console.log(`품질 변경: ${quality.name} (대역폭: ${quality.bitrate} bps)`);
});

// 에러 복구 처리
player.on('error', (error) => {
    if (error.details === 'bufferStalledError') {
        console.log('버퍼 정체 감지, 낮은 품질로 전환');
        const levels = player.getQualityLevels();
        const currentLevel = player.getCurrentLevel();
        if (currentLevel > 0) {
            player.setQualityLevel(currentLevel - 1);
        }
    }
});
```

### 2. 저지연 HLS 스트리밍

```javascript
const lowLatencyPlayer = new VideoPlayer({
    container: '#low-latency-player',
    src: 'https://example.com/low-latency.m3u8',
    hlsConfig: {
        lowLatencyMode: true,
        liveBackBufferLength: 0,
        liveSyncDuration: 3,
        liveMaxLatencyDuration: 5,
        liveDurationInfinity: true,
        highBufferWatchdogPeriod: 1,
        nudgeOffset: 0.1,
        nudgeMaxRetry: 3,
        maxFragLookUpTolerance: 0.25,
        maxLiveSyncPlaybackRate: 1.5,
    }
});

// 지연 시간 모니터링
let latencyCheckInterval;

lowLatencyPlayer.on('ready', () => {
    latencyCheckInterval = setInterval(() => {
        const hls = lowLatencyPlayer.getHLS();
        if (hls && hls.latency !== undefined) {
            console.log(`현재 지연 시간: ${hls.latency.toFixed(2)}초`);
            
            // 지연 시간이 너무 크면 경고
            if (hls.latency > 10) {
                console.warn('지연 시간이 너무 큽니다. 네트워크 상태를 확인하세요.');
            }
        }
    }, 1000);
});

lowLatencyPlayer.on('dispose', () => {
    if (latencyCheckInterval) {
        clearInterval(latencyCheckInterval);
    }
});
```

## 커스텀 컨트롤

### 1. 완전한 커스텀 컨트롤 바

```html
<div id="custom-player-container">
    <div id="video-player"></div>
    <div class="custom-control-bar">
        <button id="play-pause-btn">▶</button>
        
        <div class="time-display">
            <span id="current-time">00:00</span> / 
            <span id="duration">00:00</span>
        </div>
        
        <div class="progress-container">
            <input type="range" id="progress-bar" min="0" max="100" value="0">
            <div class="buffer-bar"></div>
        </div>
        
        <div class="volume-container">
            <button id="mute-btn">🔊</button>
            <input type="range" id="volume-bar" min="0" max="1" step="0.1" value="1">
        </div>
        
        <select id="quality-selector">
            <option value="auto">자동</option>
        </select>
        
        <button id="fullscreen-btn">⛶</button>
    </div>
</div>
```

```javascript
import { VideoPlayer, formatTime } from 'video-player-sdk';

class CustomControlBar {
    constructor(player) {
        this.player = player;
        this.isPlaying = false;
        this.isDragging = false;
        
        this.initElements();
        this.bindEvents();
        this.updateQualitySelector();
    }
    
    initElements() {
        this.playPauseBtn = document.getElementById('play-pause-btn');
        this.currentTimeEl = document.getElementById('current-time');
        this.durationEl = document.getElementById('duration');
        this.progressBar = document.getElementById('progress-bar');
        this.muteBtn = document.getElementById('mute-btn');
        this.volumeBar = document.getElementById('volume-bar');
        this.qualitySelector = document.getElementById('quality-selector');
        this.fullscreenBtn = document.getElementById('fullscreen-btn');
    }
    
    bindEvents() {
        // 재생/일시정지
        this.playPauseBtn.addEventListener('click', () => {
            if (this.isPlaying) {
                this.player.pause();
            } else {
                this.player.play();
            }
        });
        
        // 진행바
        this.progressBar.addEventListener('mousedown', () => {
            this.isDragging = true;
        });
        
        this.progressBar.addEventListener('mouseup', () => {
            this.isDragging = false;
            const time = (this.progressBar.value / 100) * this.player.duration();
            this.player.currentTime(time);
        });
        
        this.progressBar.addEventListener('input', () => {
            if (this.isDragging) {
                const time = (this.progressBar.value / 100) * this.player.duration();
                this.currentTimeEl.textContent = formatTime(time);
            }
        });
        
        // 음량
        this.muteBtn.addEventListener('click', () => {
            this.player.muted(!this.player.muted());
        });
        
        this.volumeBar.addEventListener('input', () => {
            this.player.volume(parseFloat(this.volumeBar.value));
        });
        
        // 품질 선택
        this.qualitySelector.addEventListener('change', () => {
            const value = this.qualitySelector.value;
            if (value === 'auto') {
                this.player.setAutoQuality(true);
            } else {
                this.player.setAutoQuality(false);
                this.player.setQualityLevel(parseInt(value));
            }
        });
        
        // 전체화면
        this.fullscreenBtn.addEventListener('click', () => {
            this.player.requestFullscreen();
        });
        
        // 플레이어 이벤트
        this.player.on('play', () => {
            this.isPlaying = true;
            this.playPauseBtn.textContent = '⏸';
        });
        
        this.player.on('pause', () => {
            this.isPlaying = false;
            this.playPauseBtn.textContent = '▶';
        });
        
        this.player.on('timeupdate', (currentTime) => {
            if (!this.isDragging) {
                this.currentTimeEl.textContent = formatTime(currentTime);
                const progress = (currentTime / this.player.duration()) * 100;
                this.progressBar.value = progress;
            }
        });
        
        this.player.on('durationchange', (duration) => {
            this.durationEl.textContent = formatTime(duration);
        });
        
        this.player.on('volumechange', (volume, muted) => {
            this.volumeBar.value = volume;
            this.muteBtn.textContent = muted ? '🔇' : '🔊';
        });
        
        this.player.on('hlsManifestParsed', () => {
            this.updateQualitySelector();
        });
    }
    
    updateQualitySelector() {
        const qualities = this.player.getQualityLevels();
        
        // 기존 옵션 제거 (자동 제외)
        while (this.qualitySelector.children.length > 1) {
            this.qualitySelector.removeChild(this.qualitySelector.lastChild);
        }
        
        // 품질 옵션 추가
        qualities.forEach((quality, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = quality.name;
            this.qualitySelector.appendChild(option);
        });
    }
}

// 사용법
const player = new VideoPlayer({
    container: '#video-player',
    src: 'stream.m3u8',
    controls: false  // 기본 컨트롤 숨김
});

const customControls = new CustomControlBar(player);
```

### 2. 키보드 단축키 지원

```javascript
class KeyboardControls {
    constructor(player) {
        this.player = player;
        this.bindKeyboardEvents();
    }
    
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            // 입력 필드에서는 무시
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    if (this.player.paused()) {
                        this.player.play();
                    } else {
                        this.player.pause();
                    }
                    break;
                    
                case 'ArrowLeft':
                    e.preventDefault();
                    this.seek(-10); // 10초 뒤로
                    break;
                    
                case 'ArrowRight':
                    e.preventDefault();
                    this.seek(10); // 10초 앞으로
                    break;
                    
                case 'ArrowUp':
                    e.preventDefault();
                    this.adjustVolume(0.1); // 음량 +10%
                    break;
                    
                case 'ArrowDown':
                    e.preventDefault();
                    this.adjustVolume(-0.1); // 음량 -10%
                    break;
                    
                case 'KeyM':
                    e.preventDefault();
                    this.player.muted(!this.player.muted());
                    break;
                    
                case 'KeyF':
                    e.preventDefault();
                    this.player.requestFullscreen();
                    break;
                    
                case 'Escape':
                    this.player.exitFullscreen();
                    break;
                    
                case 'Digit1':
                case 'Digit2':
                case 'Digit3':
                case 'Digit4':
                case 'Digit5':
                case 'Digit6':
                case 'Digit7':
                case 'Digit8':
                case 'Digit9':
                    e.preventDefault();
                    const percentage = parseInt(e.code.slice(-1)) * 10;
                    const time = (percentage / 100) * this.player.duration();
                    this.player.currentTime(time);
                    break;
            }
        });
    }
    
    seek(seconds) {
        const currentTime = this.player.currentTime();
        const newTime = Math.max(0, Math.min(currentTime + seconds, this.player.duration()));
        this.player.currentTime(newTime);
        
        // 시각적 피드백
        this.showSeekFeedback(seconds);
    }
    
    adjustVolume(delta) {
        const currentVolume = this.player.volume();
        const newVolume = Math.max(0, Math.min(1, currentVolume + delta));
        this.player.volume(newVolume);
        
        // 시각적 피드백
        this.showVolumeFeedback(newVolume);
    }
    
    showSeekFeedback(seconds) {
        const feedback = document.createElement('div');
        feedback.className = 'seek-feedback';
        feedback.textContent = `${seconds > 0 ? '+' : ''}${seconds}초`;
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            document.body.removeChild(feedback);
        }, 1000);
    }
    
    showVolumeFeedback(volume) {
        const feedback = document.createElement('div');
        feedback.className = 'volume-feedback';
        feedback.textContent = `음량: ${Math.round(volume * 100)}%`;
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            document.body.removeChild(feedback);
        }, 1000);
    }
}

// 사용법
const player = new VideoPlayer(options);
const keyboardControls = new KeyboardControls(player);
```

## 반응형 플레이어

### 1. 브레이크포인트 기반 설정

```javascript
import { VideoPlayer } from 'video-player-sdk';

class ResponsiveVideoPlayer {
    constructor(options) {
        this.baseOptions = options;
        this.currentBreakpoint = '';
        this.player = null;
        
        this.breakpoints = {
            mobile: '(max-width: 768px)',
            tablet: '(max-width: 1024px)',
            desktop: '(min-width: 1025px)'
        };
        
        this.init();
        this.setupResponsiveListeners();
    }
    
    init() {
        const currentBreakpoint = this.getCurrentBreakpoint();
        const options = this.getOptionsForBreakpoint(currentBreakpoint);
        
        this.player = new VideoPlayer(options);
        this.currentBreakpoint = currentBreakpoint;
    }
    
    getCurrentBreakpoint() {
        if (window.matchMedia(this.breakpoints.mobile).matches) {
            return 'mobile';
        } else if (window.matchMedia(this.breakpoints.tablet).matches) {
            return 'tablet';
        } else {
            return 'desktop';
        }
    }
    
    getOptionsForBreakpoint(breakpoint) {
        const baseOptions = { ...this.baseOptions };
        
        switch (breakpoint) {
            case 'mobile':
                return {
                    ...baseOptions,
                    width: 350,
                    height: 200,
                    fluid: true,
                    videojsOptions: {
                        ...baseOptions.videojsOptions,
                        playbackRates: [0.5, 1, 1.5], // 간소화된 재생 속도
                        controls: true,
                        bigPlayButton: true
                    }
                };
                
            case 'tablet':
                return {
                    ...baseOptions,
                    width: 600,
                    height: 340,
                    responsive: true,
                    videojsOptions: {
                        ...baseOptions.videojsOptions,
                        playbackRates: [0.5, 1, 1.25, 1.5, 2]
                    }
                };
                
            case 'desktop':
                return {
                    ...baseOptions,
                    width: 800,
                    height: 450,
                    responsive: true,
                    videojsOptions: {
                        ...baseOptions.videojsOptions,
                        playbackRates: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]
                    }
                };
                
            default:
                return baseOptions;
        }
    }
    
    setupResponsiveListeners() {
        Object.entries(this.breakpoints).forEach(([name, query]) => {
            const mediaQuery = window.matchMedia(query);
            mediaQuery.addListener(() => this.handleBreakpointChange());
        });
    }
    
    handleBreakpointChange() {
        const newBreakpoint = this.getCurrentBreakpoint();
        
        if (newBreakpoint !== this.currentBreakpoint) {
            console.log(`브레이크포인트 변경: ${this.currentBreakpoint} → ${newBreakpoint}`);
            
            // 현재 상태 저장
            const currentSrc = this.player.src();
            const currentTime = this.player.currentTime();
            const currentVolume = this.player.volume();
            const wasPaused = this.player.paused();
            
            // 기존 플레이어 제거
            this.player.dispose();
            
            // 새 설정으로 플레이어 재생성
            const newOptions = this.getOptionsForBreakpoint(newBreakpoint);
            this.player = new VideoPlayer(newOptions);
            
            // 상태 복원
            this.player.on('ready', () => {
                if (currentSrc) {
                    this.player.src(currentSrc);
                }
                this.player.volume(currentVolume);
                this.player.currentTime(currentTime);
                
                if (!wasPaused) {
                    this.player.play();
                }
            });
            
            this.currentBreakpoint = newBreakpoint;
        }
    }
    
    // 기존 플레이어 메서드들을 프록시
    play() { return this.player.play(); }
    pause() { return this.player.pause(); }
    currentTime(time) { return this.player.currentTime(time); }
    volume(vol) { return this.player.volume(vol); }
    src(source) { return this.player.src(source); }
    on(event, handler) { return this.player.on(event, handler); }
    off(event, handler) { return this.player.off(event, handler); }
    dispose() { return this.player.dispose(); }
}

// 사용법
const responsivePlayer = new ResponsiveVideoPlayer({
    container: '#responsive-player',
    src: 'video.m3u8',
    controls: true,
    autoplay: false
});
```

### 2. 컨테이너 크기 기반 적응

```javascript
class ContainerAdaptivePlayer {
    constructor(options) {
        this.options = options;
        this.container = typeof options.container === 'string' 
            ? document.querySelector(options.container) 
            : options.container;
        
        this.player = null;
        this.resizeObserver = null;
        
        this.init();
        this.setupResizeObserver();
    }
    
    init() {
        this.player = new VideoPlayer(this.options);
    }
    
    setupResizeObserver() {
        if (window.ResizeObserver) {
            this.resizeObserver = new ResizeObserver((entries) => {
                for (const entry of entries) {
                    this.handleContainerResize(entry.contentRect);
                }
            });
            
            this.resizeObserver.observe(this.container);
        } else {
            // 폴백: window resize 이벤트 사용
            window.addEventListener('resize', () => {
                const rect = this.container.getBoundingClientRect();
                this.handleContainerResize(rect);
            });
        }
    }
    
    handleContainerResize(rect) {
        const width = rect.width;
        
        // 컨테이너 크기에 따른 설정 조정
        if (width < 400) {
            // 매우 작은 화면
            this.adjustForSmallScreen();
        } else if (width < 600) {
            // 작은 화면
            this.adjustForMediumScreen();
        } else {
            // 큰 화면
            this.adjustForLargeScreen();
        }
    }
    
    adjustForSmallScreen() {
        // 컨트롤 바 간소화
        this.hideAdvancedControls();
        // 폰트 크기 조정
        this.adjustFontSize('small');
    }
    
    adjustForMediumScreen() {
        this.showBasicControls();
        this.adjustFontSize('medium');
    }
    
    adjustForLargeScreen() {
        this.showAllControls();
        this.adjustFontSize('large');
    }
    
    hideAdvancedControls() {
        const playerElement = this.container.querySelector('.video-js');
        if (playerElement) {
            playerElement.classList.add('vjs-minimal-controls');
        }
    }
    
    showBasicControls() {
        const playerElement = this.container.querySelector('.video-js');
        if (playerElement) {
            playerElement.classList.remove('vjs-minimal-controls');
            playerElement.classList.add('vjs-basic-controls');
        }
    }
    
    showAllControls() {
        const playerElement = this.container.querySelector('.video-js');
        if (playerElement) {
            playerElement.classList.remove('vjs-minimal-controls', 'vjs-basic-controls');
        }
    }
    
    adjustFontSize(size) {
        const playerElement = this.container.querySelector('.video-js');
        if (playerElement) {
            playerElement.classList.remove('vjs-font-small', 'vjs-font-medium', 'vjs-font-large');
            playerElement.classList.add(`vjs-font-${size}`);
        }
    }
    
    dispose() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        if (this.player) {
            this.player.dispose();
        }
    }
}

// CSS (일반 CSS)
const responsiveStyles = `
.vjs-minimal-controls .vjs-playback-rate,
.vjs-minimal-controls .vjs-chapters-button,
.vjs-minimal-controls .vjs-descriptions-button,
.vjs-minimal-controls .vjs-captions-button {
    display: none !important;
}

.vjs-basic-controls .vjs-playback-rate {
    display: none !important;
}

.vjs-font-small {
    font-size: 12px;
}

.vjs-font-medium {
    font-size: 14px;
}

.vjs-font-large {
    font-size: 16px;
}

.vjs-font-small .vjs-big-play-button {
    width: 60px;
    height: 60px;
    line-height: 56px;
    font-size: 20px;
}

.vjs-font-large .vjs-big-play-button {
    width: 100px;
    height: 100px;
    line-height: 96px;
    font-size: 40px;
}
`;
```

이러한 예시들을 통해 Video Player SDK의 다양한 활용 방법을 확인할 수 있습니다. 각 예시는 실제 프로젝트에서 바로 사용할 수 있도록 구성되어 있으며, 필요에 따라 커스터마이징하여 사용하시면 됩니다.
