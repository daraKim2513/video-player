// UMD 빌드에서 전역 객체로 노출된 VideoPlayerSDK 사용
// 라이브러리가 로드될 때까지 기다림
let VideoPlayer, checkBrowserSupport, EVENTS, formatTime;

function initializeSDK() {
    if (typeof window.VideoPlayerSDK === 'undefined') {
        console.error('VideoPlayerSDK not loaded');
        return false;
    }
    
    // 디버깅: VideoPlayerSDK 객체 확인
    console.log('VideoPlayerSDK:', window.VideoPlayerSDK);
    console.log('Available properties:', Object.keys(window.VideoPlayerSDK));
    
    // 함수들 추출
    try {
        ({ VideoPlayer, checkBrowserSupport, EVENTS, formatTime } = window.VideoPlayerSDK);
        
        // 각 함수 확인
        console.log('VideoPlayer:', typeof VideoPlayer);
        console.log('checkBrowserSupport:', typeof checkBrowserSupport);
        console.log('EVENTS:', typeof EVENTS);
        console.log('formatTime:', typeof formatTime);
        
        return true;
    } catch (error) {
        console.error('Error destructuring VideoPlayerSDK:', error);
        return false;
    }
}

// 전역 변수
let player = null;
let eventsLog = [];
let isAutoQuality = true;

// DOM 요소들
const elements = {
    videoContainer: document.getElementById('video-container'),
    videoUrlInput: document.getElementById('video-url'),
    volumeSlider: document.getElementById('volume-slider'),
    seekSlider: document.getElementById('seek-slider'),
    qualitySelector: document.getElementById('quality-selector'),
    eventsLogElement: document.getElementById('events-log'),
    
    // 상태 표시 요소들
    currentTime: document.getElementById('current-time'),
    duration: document.getElementById('duration'),
    volumeStatus: document.getElementById('volume-status'),
    playerStatus: document.getElementById('player-status'),
    qualityStatus: document.getElementById('quality-status'),
    bufferStatus: document.getElementById('buffer-status'),
    
    // 브라우저 지원 상태
    videojsSupport: document.getElementById('videojs-support'),
    hlsSupport: document.getElementById('hls-support'),
    nativeHlsSupport: document.getElementById('native-hls-support'),
    mp4Support: document.getElementById('mp4-support'),
};

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    // SDK 초기화 확인
    if (!initializeSDK()) {
        console.error('Failed to initialize VideoPlayerSDK');
        return;
    }
    
    initializeDemo();
});

function initializeDemo() {
    logEvent('DEMO_INIT', '데모 초기화 시작');
    
    // 브라우저 지원 상태 확인
    checkAndDisplayBrowserSupport();
    
    // 플레이어 생성
    createPlayer();
    
    // UI 이벤트 바인딩
    setupUIEvents();
    
    logEvent('DEMO_READY', '데모 준비 완료');
}

function checkAndDisplayBrowserSupport() {
    let support;
    
    // checkBrowserSupport 함수가 있는지 확인
    if (typeof checkBrowserSupport === 'function') {
        support = checkBrowserSupport();
    } else {
        // 수동으로 브라우저 지원 확인
        console.warn('checkBrowserSupport function not available, checking manually');
        const video = document.createElement('video');
        support = {
            videojs: typeof window.videojs !== 'undefined',
            hls: typeof window.Hls !== 'undefined',
            nativeHLS: video.canPlayType('application/vnd.apple.mpegurl') !== '',
            mp4: video.canPlayType('video/mp4') !== ''
        };
    }
    
    elements.videojsSupport.textContent = support.videojs ? '✓ 지원됨' : '✗ 지원 안됨';
    elements.hlsSupport.textContent = support.hls ? '✓ 지원됨' : '✗ 지원 안됨';
    elements.nativeHlsSupport.textContent = support.nativeHLS ? '✓ 지원됨' : '✗ 지원 안됨';
    elements.mp4Support.textContent = support.mp4 ? '✓ 지원됨' : '✗ 지원 안됨';
    
    logEvent('BROWSER_SUPPORT', `VideoJS: ${support.videojs}, HLS: ${support.hls}, Native HLS: ${support.nativeHLS}, MP4: ${support.mp4}`);
}

function createPlayer() {
    try {
        logEvent('PLAYER_CREATE', '플레이어 생성 중...');
        
        // 기존 플레이어 정리
        if (player) {
            player.dispose();
            player = null;
        }
        
        // 새 플레이어 생성
        player = new VideoPlayer({
            container: elements.videoContainer,
            width: 800,
            height: 450,
            controls: true,
            responsive: true,
            fluid: false,
            autoplay: false,
            muted: false,
            hlsConfig: {
                debug: false,
                enableWorker: true,
                lowLatencyMode: false,
                startLevel: -1,
            },
            videojsOptions: {
                playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
                language: 'ko',
            }
        });
        
        setupPlayerEvents();
        logEvent('PLAYER_CREATED', '플레이어 생성 완료');
        
    } catch (error) {
        logEvent('PLAYER_ERROR', `플레이어 생성 실패: ${error.message}`);
        updatePlayerStatus(`오류: ${error.message}`);
    }
}

function setupPlayerEvents() {
    if (!player) return;
    
    // 기본 이벤트들
    player.on('ready', () => {
        updatePlayerStatus('준비 완료');
        logEvent('READY', '플레이어 준비 완료');
    });
    
    player.on('play', () => {
        updatePlayerStatus('재생 중');
        logEvent('PLAY', '재생 시작');
    });
    
    player.on('pause', () => {
        updatePlayerStatus('일시정지');
        logEvent('PAUSE', '일시정지');
    });
    
    player.on('ended', () => {
        updatePlayerStatus('재생 완료');
        logEvent('ENDED', '재생 완료');
    });
    
    player.on('timeupdate', (currentTime) => {
        updateTimeDisplay();
        updateSeekSlider();
        updateBufferStatus();
    });
    
    player.on('durationchange', () => {
        updateTimeDisplay();
        setupSeekSlider();
    });
    
    player.on('volumechange', () => {
        updateVolumeDisplay();
    });
    
    player.on('waiting', () => {
        updatePlayerStatus('버퍼링 중...');
        logEvent('WAITING', '버퍼링 대기');
    });
    
    player.on('canplay', () => {
        updatePlayerStatus('재생 가능');
        logEvent('CANPLAY', '재생 가능 상태');
    });
    
    player.on('error', (error) => {
        const errorMsg = error?.message || '알 수 없는 오류';
        updatePlayerStatus(`오류: ${errorMsg}`);
        logEvent('ERROR', errorMsg);
    });
    
    // HLS 이벤트들
    player.on('hlsManifestParsed', (event, data) => {
        const qualityLevels = player.getQualityLevels();
        updateQualitySelector(qualityLevels);
        logEvent('HLS_MANIFEST', `품질 레벨 ${qualityLevels.length}개 로드됨`);
    });
    
    player.on('qualitychange', (quality) => {
        elements.qualityStatus.textContent = quality ? quality.name : '알 수 없음';
        logEvent('QUALITY_CHANGE', `${quality?.name} (${quality?.width}x${quality?.height})`);
    });
    
    player.on('hlsLevelSwitched', (event, data) => {
        logEvent('HLS_LEVEL_SWITCHED', `레벨 ${data.level}로 전환`);
    });
}

function setupUIEvents() {
    // 탐색 슬라이더
    elements.seekSlider.addEventListener('input', () => {
        if (player && !isNaN(player.duration())) {
            const time = (elements.seekSlider.value / 100) * player.duration();
            player.currentTime(time);
        }
    });
    
    // 음량 슬라이더
    elements.volumeSlider.addEventListener('input', () => {
        if (player) {
            player.volume(parseFloat(elements.volumeSlider.value));
        }
    });
    
    // URL 입력 엔터 키
    elements.videoUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loadVideo();
        }
    });
    
    // 품질 선택기
    elements.qualitySelector.addEventListener('change', () => {
        const value = elements.qualitySelector.value;
        if (value === 'auto') {
            player.setAutoQuality(true);
            isAutoQuality = true;
        } else {
            player.setAutoQuality(false);
            player.setQualityLevel(parseInt(value));
            isAutoQuality = false;
        }
    });
}

// 글로벌 함수들
window.loadVideo = function() {
    const url = elements.videoUrlInput.value.trim();
    if (!url) {
        alert('비디오 URL을 입력해주세요.');
        return;
    }
    
    logEvent('LOAD_VIDEO', url);
    updatePlayerStatus('로딩 중...');
    
    if (player) {
        player.src(url);
    }
};

window.loadPreset = function(url) {
    elements.videoUrlInput.value = url;
    loadVideo();
};

window.setVolume = function(volume) {
    if (player) {
        player.volume(parseFloat(volume));
    }
};

window.toggleMute = function() {
    if (player) {
        const currentMuted = player.muted();
        player.muted(!currentMuted);
        logEvent('MUTE_TOGGLE', !currentMuted ? '음소거' : '음소거 해제');
    }
};

window.seekTo = function(percent) {
    if (player && !isNaN(player.duration())) {
        const time = (percent / 100) * player.duration();
        player.currentTime(time);
    }
};

window.toggleAutoQuality = function() {
    if (player) {
        isAutoQuality = !isAutoQuality;
        player.setAutoQuality(isAutoQuality);
        
        if (isAutoQuality) {
            elements.qualitySelector.value = 'auto';
        }
        
        logEvent('AUTO_QUALITY_TOGGLE', isAutoQuality ? '자동 품질 활성화' : '수동 품질 모드');
    }
};

// UI 업데이트 함수들
function updateTimeDisplay() {
    if (!player) return;
    
    const current = player.currentTime() || 0;
    const duration = player.duration() || 0;
    
    // formatTime 함수가 있는지 확인
    const timeFormatter = typeof formatTime === 'function' ? formatTime : (time) => {
        if (isNaN(time)) return '00:00';
        const hours = Math.floor(time / 3600);
        const minutes = Math.floor((time % 3600) / 60);
        const seconds = Math.floor(time % 60);
        
        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };
    
    elements.currentTime.textContent = timeFormatter(current);
    elements.duration.textContent = timeFormatter(duration);
}

function updateSeekSlider() {
    if (!player) return;
    
    const current = player.currentTime() || 0;
    const duration = player.duration() || 0;
    
    if (duration > 0) {
        const percent = (current / duration) * 100;
        elements.seekSlider.value = percent;
    }
}

function setupSeekSlider() {
    if (!player) return;
    
    const duration = player.duration() || 0;
    elements.seekSlider.disabled = duration === 0;
}

function updateVolumeDisplay() {
    if (!player) return;
    
    const volume = Math.round(player.volume() * 100);
    const muted = player.muted();
    
    elements.volumeStatus.textContent = muted ? '음소거' : `${volume}%`;
    elements.volumeSlider.value = muted ? 0 : player.volume();
}

function updatePlayerStatus(status) {
    elements.playerStatus.textContent = status;
}

function updateBufferStatus() {
    if (!player) return;
    
    try {
        const buffered = player.buffered();
        const currentTime = player.currentTime() || 0;
        const duration = player.duration() || 0;
        
        if (buffered.length > 0 && duration > 0) {
            // 현재 시점에서 버퍼된 끝 지점 찾기
            let bufferedEnd = 0;
            for (let i = 0; i < buffered.length; i++) {
                if (currentTime >= buffered.start(i) && currentTime <= buffered.end(i)) {
                    bufferedEnd = buffered.end(i);
                    break;
                }
            }
            
            const bufferPercent = Math.round((bufferedEnd / duration) * 100);
            elements.bufferStatus.textContent = `${bufferPercent}%`;
        } else {
            elements.bufferStatus.textContent = '0%';
        }
    } catch (error) {
        elements.bufferStatus.textContent = 'N/A';
    }
}

function updateQualitySelector(qualities) {
    // 기존 옵션 제거 (자동 제외)
    while (elements.qualitySelector.children.length > 1) {
        elements.qualitySelector.removeChild(elements.qualitySelector.lastChild);
    }
    
    // 새 품질 옵션 추가
    qualities.forEach((quality, index) => {
        const option = document.createElement('option');
        option.value = index.toString();
        option.textContent = quality.name;
        elements.qualitySelector.appendChild(option);
    });
}

function logEvent(event, data = '') {
    const timestamp = new Date().toLocaleTimeString('ko-KR', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    
    const logEntry = { timestamp, event, data };
    eventsLog.push(logEntry);
    
    // 로그가 100개를 넘으면 오래된 것 제거
    if (eventsLog.length > 100) {
        eventsLog.shift();
    }
    
    // DOM 업데이트
    updateLogDisplay();
    
    // 콘솔에도 출력
    console.log(`[${timestamp}] ${event}:`, data);
}

function updateLogDisplay() {
    const logHtml = eventsLog.map(entry => {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'log-entry';
        
        const timeSpan = document.createElement('span');
        timeSpan.className = 'log-timestamp';
        timeSpan.textContent = `[${entry.timestamp}]`;
        
        const eventSpan = document.createElement('span');
        eventSpan.className = 'log-event';
        eventSpan.textContent = entry.event;
        
        const dataSpan = document.createElement('span');
        dataSpan.className = 'log-data';
        dataSpan.textContent = entry.data;
        
        entryDiv.appendChild(timeSpan);
        entryDiv.appendChild(eventSpan);
        entryDiv.appendChild(dataSpan);
        
        return entryDiv.outerHTML;
    }).join('');
    
    elements.eventsLogElement.innerHTML = logHtml;
    elements.eventsLogElement.scrollTop = elements.eventsLogElement.scrollHeight;
}

// 플레이어를 전역 객체로 노출 (디버깅용)
window.player = player;
window.logEvent = logEvent;

console.log('🎬 Video Player SDK Demo Ready!');
console.log('Available: player, logEvent');
console.log('Browser Support:', checkBrowserSupport());