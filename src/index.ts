/**
 * Video Player SDK
 *
 * video.js와 hls.js를 사용한 HLS 스트리밍 지원 비디오 플레이어 SDK
 *
 * @example
 * ```typescript
 * import { VideoPlayer } from 'video-player-sdk';
 *
 * const player = new VideoPlayer({
 *   container: '#video-container',
 *   src: 'https://example.com/video.m3u8',
 *   autoplay: false,
 *   controls: true
 * });
 *
 * player.on('ready', () => {
 *   console.log('Player is ready');
 * });
 *
 * player.play();
 * ```
 */

// 메인 클래스 import 및 export
import { VideoPlayer } from './VideoPlayer';

// 타입 정의 export
export type {
  VideoPlayerOptions,
  VideoPlayerEvents,
  VideoPlayerEventType,
  VideoPlayerAPI,
  QualityLevel,
  HLSInstance,
} from './types';

// 유틸리티 함수 export
export {
  getElement,
  isHLSUrl,
  isNativeHLSSupported,
  formatTime,
  formatBitrate,
  getQualityLabel,
  debounce,
  throttle,
  deepMerge,
} from './utils';

// 메인 클래스 export
export { VideoPlayer };

// 기본 내보내기
export default VideoPlayer;

// 버전 정보
export const VERSION = '1.0.0';

/**
 * SDK 초기화 및 글로벌 설정
 */
export class VideoPlayerSDK {
  private static instance: VideoPlayerSDK;
  private config: {
    debug: boolean;
    defaultHLSConfig: any;
    defaultVideojsOptions: any;
  } = {
    debug: false,
    defaultHLSConfig: {
      debug: false,
      enableWorker: true,
      lowLatencyMode: false,
    },
    defaultVideojsOptions: {
      language: 'ko',
    },
  };

  private constructor() {}

  /**
   * SDK 싱글톤 인스턴스 반환
   */
  static getInstance(): VideoPlayerSDK {
    if (!VideoPlayerSDK.instance) {
      VideoPlayerSDK.instance = new VideoPlayerSDK();
    }
    return VideoPlayerSDK.instance;
  }

  /**
   * 글로벌 설정
   */
  configure(config: Partial<VideoPlayerSDK['config']>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 디버그 모드 설정
   */
  setDebug(debug: boolean): void {
    this.config.debug = debug;
  }

  /**
   * 기본 HLS 설정
   */
  setDefaultHLSConfig(config: any): void {
    this.config.defaultHLSConfig = {
      ...this.config.defaultHLSConfig,
      ...config,
    };
  }

  /**
   * 기본 Video.js 설정
   */
  setDefaultVideojsOptions(options: any): void {
    this.config.defaultVideojsOptions = {
      ...this.config.defaultVideojsOptions,
      ...options,
    };
  }

  /**
   * 현재 설정 반환
   */
  getConfig() {
    return { ...this.config };
  }

  /**
   * 여러 플레이어 인스턴스 생성 및 관리
   */
  createPlayer(options: import('./types').VideoPlayerOptions): VideoPlayer {
    const mergedOptions = {
      ...options,
      hlsConfig: { ...this.config.defaultHLSConfig, ...options.hlsConfig },
      videojsOptions: {
        ...this.config.defaultVideojsOptions,
        ...options.videojsOptions,
      },
    };

    const player = new VideoPlayer(mergedOptions);

    if (this.config.debug) {
      console.log('VideoPlayer created with options:', mergedOptions);
    }

    return player;
  }
}

/**
 * 편의 함수: 플레이어 생성
 */
export function createPlayer(options: import('./types').VideoPlayerOptions): VideoPlayer {
  return VideoPlayerSDK.getInstance().createPlayer(options);
}

/**
 * 편의 함수: SDK 설정
 */
export function configure(
  config: Parameters<VideoPlayerSDK['configure']>[0]
): void {
  VideoPlayerSDK.getInstance().configure(config);
}

/**
 * 브라우저 호환성 확인
 */
export function checkBrowserSupport(): {
  videojs: boolean;
  hls: boolean;
  nativeHLS: boolean;
  webm: boolean;
  mp4: boolean;
} {
  const video = document.createElement('video');

  return {
    videojs: typeof window !== 'undefined' && 'videojs' in window,
    hls: typeof window !== 'undefined' && 'Hls' in window,
    nativeHLS: video.canPlayType('application/vnd.apple.mpegurl') !== '',
    webm: video.canPlayType('video/webm') !== '',
    mp4: video.canPlayType('video/mp4') !== '',
  };
}

/**
 * 지원되는 비디오 형식 목록
 */
export const SUPPORTED_FORMATS = {
  HLS: ['m3u8', 'application/x-mpegURL', 'application/vnd.apple.mpegurl'],
  MP4: ['mp4', 'video/mp4'],
  WEBM: ['webm', 'video/webm'],
  OGV: ['ogv', 'video/ogg'],
} as const;

/**
 * 기본 이벤트 이름 상수
 */
export const EVENTS = {
  READY: 'ready',
  PLAY: 'play',
  PAUSE: 'pause',
  ENDED: 'ended',
  TIME_UPDATE: 'timeupdate',
  DURATION_CHANGE: 'durationchange',
  VOLUME_CHANGE: 'volumechange',
  SEEKING: 'seeking',
  SEEKED: 'seeked',
  WAITING: 'waiting',
  CAN_PLAY: 'canplay',
  CAN_PLAY_THROUGH: 'canplaythrough',
  LOAD_START: 'loadstart',
  LOADED_DATA: 'loadeddata',
  LOADED_METADATA: 'loadedmetadata',
  PROGRESS: 'progress',
  ERROR: 'error',
  HLS_MANIFEST_PARSED: 'hlsManifestParsed',
  HLS_LEVEL_SWITCHED: 'hlsLevelSwitched',
  HLS_FRAG_PARSING_ERROR: 'hlsFragParsingError',
  QUALITY_CHANGE: 'qualitychange',
} as const;
