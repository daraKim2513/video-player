import videojs from 'video.js';

type VideoJsPlayer = any;
import Hls from 'hls.js';
import {
  VideoPlayerOptions,
  VideoPlayerEvents,
  VideoPlayerEventType,
  VideoPlayerAPI,
  QualityLevel,
  HLSInstance,
} from './types';
import {
  getElement,
  isHLSUrl,
  isNativeHLSSupported,
  formatTime,
  getQualityLabel,
  debounce,
  deepMerge,
} from './utils';

// Video.js 스타일 임포트
import 'video.js/dist/video-js.css';
// 커스텀 스타일 임포트
import './styles/video-player.css';

/**
 * 비디오 플레이어 SDK 메인 클래스
 * video.js와 hls.js를 사용하여 HLS 스트리밍을 지원하는 비디오 플레이어를 제공합니다.
 */
export class VideoPlayer implements VideoPlayerAPI {
  private player: VideoJsPlayer | null = null;
  private hls: HLSInstance | null = null;
  private container: HTMLElement;
  private videoElement: HTMLVideoElement | null = null;
  private options: VideoPlayerOptions;
  private listeners: Map<VideoPlayerEventType, Function[]> = new Map();
  private qualityLevels: QualityLevel[] = [];
  private currentQuality: number = -1;
  private autoQuality: boolean = true;

  constructor(options: VideoPlayerOptions) {
    this.options = this.mergeDefaultOptions(options);
    this.container = getElement(this.options.container);
    this.initialize();
  }

  /**
   * 기본 옵션과 사용자 옵션을 병합
   */
  private mergeDefaultOptions(options: VideoPlayerOptions): VideoPlayerOptions {
    const defaultOptions: Partial<VideoPlayerOptions> = {
      autoplay: false,
      muted: false,
      controls: true,
      responsive: true,
      fluid: false,
      hlsConfig: {
        debug: false,
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 30,
        maxBufferLength: 30,
        maxMaxBufferLength: 600,
      },
      videojsOptions: {
        playbackRates: [0.5, 1, 1.25, 1.5, 2],
        language: 'ko',
      },
    };

    return deepMerge(defaultOptions, options) as VideoPlayerOptions;
  }

  /**
   * 플레이어 초기화
   */
  private async initialize(): Promise<void> {
    try {
      this.createVideoElement();
      this.initializeVideoJS();
      this.setupEventListeners();

      if (this.options.src) {
        await this.loadVideo(this.options.src, this.options.type);
      }

      this.emit('ready');
    } catch (error) {
      console.error('Failed to initialize video player:', error);
      this.emit('error', error);
    }
  }

  /**
   * 비디오 엘리먼트 생성
   */
  private createVideoElement(): void {
    this.videoElement = document.createElement('video');
    this.videoElement.className = 'video-js vjs-default-skin';

    // 기본 속성 설정
    if (this.options.width) this.videoElement.width = this.options.width;
    if (this.options.height) this.videoElement.height = this.options.height;
    if (this.options.poster) this.videoElement.poster = this.options.poster;
    if (this.options.autoplay) this.videoElement.autoplay = true;
    if (this.options.muted) this.videoElement.muted = true;
    if (this.options.controls) this.videoElement.controls = true;

    // 컨테이너에 추가
    this.container.appendChild(this.videoElement);
  }

  /**
   * Video.js 초기화
   */
  private initializeVideoJS(): void {
    if (!this.videoElement) return;

    const videojsOptions = {
      responsive: this.options.responsive,
      fluid: this.options.fluid,
      controls: this.options.controls,
      autoplay: this.options.autoplay,
      muted: this.options.muted,
      preload: 'metadata',
      ...this.options.videojsOptions,
    };

    this.player = videojs(this.videoElement, videojsOptions);

    // 품질 선택 버튼 추가
    this.addQualitySelector();
  }

  /**
   * 이벤트 리스너 설정
   */
  private setupEventListeners(): void {
    if (!this.player) return;

    // Video.js 이벤트를 SDK 이벤트로 전달
    const eventMap: { [key: string]: VideoPlayerEventType } = {
      play: 'play',
      pause: 'pause',
      ended: 'ended',
      timeupdate: 'timeupdate',
      durationchange: 'durationchange',
      volumechange: 'volumechange',
      seeking: 'seeking',
      seeked: 'seeked',
      waiting: 'waiting',
      canplay: 'canplay',
      canplaythrough: 'canplaythrough',
      loadstart: 'loadstart',
      loadeddata: 'loadeddata',
      loadedmetadata: 'loadedmetadata',
      progress: 'progress',
      error: 'error',
    };

    Object.entries(eventMap).forEach(([vjsEvent, sdkEvent]) => {
      this.player!.on(vjsEvent, () => {
        switch (sdkEvent) {
          case 'timeupdate':
            this.emit(sdkEvent, this.currentTime());
            break;
          case 'durationchange':
            this.emit(sdkEvent, this.duration());
            break;
          case 'volumechange':
            this.emit(sdkEvent, this.volume(), this.muted());
            break;
          case 'error':
            this.emit(sdkEvent, this.player!.error());
            break;
          default:
            this.emit(sdkEvent);
        }
      });
    });
  }

  /**
   * 비디오 로드
   */
  private async loadVideo(src: string, type?: string): Promise<void> {
    if (!this.player || !this.videoElement) return;

    if (isHLSUrl(src)) {
      await this.loadHLSVideo(src);
    } else {
      this.loadRegularVideo(src, type);
    }
  }

  /**
   * HLS 비디오 로드
   */
  private async loadHLSVideo(src: string): Promise<void> {
    if (!this.videoElement) return;

    // 네이티브 HLS 지원 확인
    if (isNativeHLSSupported()) {
      this.player!.src({ src, type: 'application/x-mpegURL' });
      return;
    }

    // HLS.js 사용
    if (Hls.isSupported()) {
      this.hls = new Hls(this.options.hlsConfig) as HLSInstance;

      // HLS 이벤트 설정
      this.setupHLSEvents();

      this.hls.loadSource(src);
      this.hls.attachMedia(this.videoElement);
    } else {
      throw new Error('HLS is not supported in this browser');
    }
  }

  /**
   * 일반 비디오 로드
   */
  private loadRegularVideo(src: string, type?: string): void {
    if (!this.player) return;

    const source: any = { src };
    if (type) source.type = type;

    this.player.src(source);
  }

  /**
   * HLS 이벤트 설정
   */
  private setupHLSEvents(): void {
    if (!this.hls) return;

    this.hls.on(Hls.Events.MANIFEST_PARSED, (event: any, data: any) => {
      this.updateQualityLevels();
      this.emit('hlsManifestParsed', event, data);
    });

    this.hls.on(Hls.Events.LEVEL_SWITCHED, (event: any, data: any) => {
      this.currentQuality = data.level;
      this.emit('hlsLevelSwitched', event, data);
      this.emit('qualitychange', this.qualityLevels[data.level]);
    });

    this.hls.on(Hls.Events.ERROR, (event: any, data: any) => {
      if (data.fatal) {
        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            console.error('Fatal network error encountered, try to recover');
            this.hls!.startLoad();
            break;
          case Hls.ErrorTypes.MEDIA_ERROR:
            console.error('Fatal media error encountered, try to recover');
            this.hls!.recoverMediaError();
            break;
          default:
            console.error('Fatal error, cannot recover');
            this.hls!.destroy();
            this.emit('error', data);
            break;
        }
      }
    });
  }

  /**
   * 품질 레벨 업데이트
   */
  private updateQualityLevels(): void {
    if (!this.hls) return;

    this.qualityLevels = this.hls.levels.map((level, index) => ({
      height: level.height,
      width: level.width,
      bitrate: level.bitrate,
      level: index,
      name: getQualityLabel(level.width, level.height, level.bitrate),
    }));

    this.updateQualitySelector();
  }

  /**
   * 품질 선택 버튼 추가
   */
  private addQualitySelector(): void {
    if (!this.player) return;

    // 품질 선택 버튼을 위한 커스텀 컴포넌트 등록은 Video.js 플러그인으로 구현
    // 여기서는 간단한 형태로 구현
  }

  /**
   * 품질 선택기 업데이트
   */
  private updateQualitySelector(): void {
    // 품질 레벨이 변경될 때 선택기 업데이트
  }

  /**
   * 이벤트 발생
   */
  private emit<K extends VideoPlayerEventType>(
    event: K,
    ...args: Parameters<VideoPlayerEvents[K]>
  ): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(...args));
    }
  }

  // Public API Methods

  /**
   * 이벤트 리스너 등록
   */
  on<K extends VideoPlayerEventType>(
    event: K,
    handler: VideoPlayerEvents[K]
  ): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(handler);
  }

  /**
   * 이벤트 리스너 제거
   */
  off<K extends VideoPlayerEventType>(
    event: K,
    handler: VideoPlayerEvents[K]
  ): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * 비디오 재생
   */
  async play(): Promise<void> {
    if (!this.player) return;
    return this.player.play();
  }

  /**
   * 비디오 일시정지
   */
  pause(): void {
    if (!this.player) return;
    this.player.pause();
  }

  /**
   * 현재 재생 시간 설정/반환
   */
  currentTime(time?: number): number {
    if (!this.player) return 0;
    if (time !== undefined) {
      this.player.currentTime(time);
    }
    return this.player.currentTime() || 0;
  }

  /**
   * 비디오 전체 길이 반환
   */
  duration(): number {
    if (!this.player) return 0;
    return this.player.duration() || 0;
  }

  /**
   * 음량 설정/반환 (0-1)
   */
  volume(vol?: number): number {
    if (!this.player) return 0;
    if (vol !== undefined) {
      this.player.volume(Math.max(0, Math.min(1, vol)));
    }
    return this.player.volume();
  }

  /**
   * 음소거 설정/반환
   */
  muted(muted?: boolean): boolean {
    if (!this.player) return false;
    if (muted !== undefined) {
      this.player.muted(muted);
    }
    return this.player.muted();
  }

  /**
   * 전체화면 전환
   */
  requestFullscreen(): void {
    if (!this.player) return;
    this.player.requestFullscreen();
  }

  /**
   * 전체화면 종료
   */
  exitFullscreen(): void {
    if (!this.player) return;
    this.player.exitFullscreen();
  }

  /**
   * 비디오 소스 변경
   */
  src(source: string | { src: string; type: string }[]): void {
    if (!this.player) return;

    if (typeof source === 'string') {
      this.loadVideo(source);
    } else {
      this.player.src(source);
    }
  }

  /**
   * 포스터 설정
   */
  poster(url?: string): string {
    if (!this.player) return '';
    if (url !== undefined) {
      this.player.poster(url);
    }
    return this.player.poster();
  }

  /**
   * 품질 레벨 목록 반환
   */
  getQualityLevels(): QualityLevel[] {
    return [...this.qualityLevels];
  }

  /**
   * 품질 레벨 설정
   */
  setQualityLevel(level: number): void {
    if (this.hls && level >= 0 && level < this.qualityLevels.length) {
      this.hls.currentLevel = level;
      this.autoQuality = false;
      this.currentQuality = level;
    }
  }

  /**
   * 자동 품질 조절 활성화/비활성화
   */
  setAutoQuality(auto: boolean): void {
    if (this.hls) {
      this.autoQuality = auto;
      this.hls.currentLevel = auto ? -1 : this.currentQuality;
    }
  }

  /**
   * 버퍼링 정보 반환
   */
  buffered(): TimeRanges {
    if (!this.player) {
      return {} as TimeRanges;
    }
    return this.player.buffered();
  }

  /**
   * 재생 가능 여부 반환
   */
  readyState(): number {
    if (!this.player) return 0;
    return this.player.readyState();
  }

  /**
   * 네트워크 상태 반환
   */
  networkState(): number {
    if (!this.videoElement) return 0;
    return this.videoElement.networkState;
  }

  /**
   * 에러 정보 반환
   */
  error(): any {
    if (!this.player) return null;
    return this.player.error();
  }

  /**
   * 플레이어 제거
   */
  dispose(): void {
    // 이벤트 리스너 정리
    this.listeners.clear();

    // HLS 인스턴스 정리
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }

    // Video.js 플레이어 정리
    if (this.player) {
      this.player.dispose();
      this.player = null;
    }

    // DOM 요소 정리
    if (this.videoElement && this.container.contains(this.videoElement)) {
      this.container.removeChild(this.videoElement);
    }
    this.videoElement = null;
  }
}
