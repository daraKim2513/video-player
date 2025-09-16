import videojs from 'video.js';

export interface VideoPlayerOptions {
  /** 비디오 컨테이너 요소 또는 선택자 */
  container: string | HTMLElement;
  /** 비디오 소스 URL */
  src?: string;
  /** 비디오 타입 (예: 'application/x-mpegURL' for HLS) */
  type?: string;
  /** 자동 재생 여부 */
  autoplay?: boolean;
  /** 음소거 상태 */
  muted?: boolean;
  /** 컨트롤 표시 여부 */
  controls?: boolean;
  /** 포스터 이미지 URL */
  poster?: string;
  /** 비디오 크기 */
  width?: number;
  height?: number;
  /** 반응형 여부 */
  responsive?: boolean;
  /** 유체 레이아웃 여부 */
  fluid?: boolean;
  /** HLS 설정 */
  hlsConfig?: {
    debug?: boolean;
    enableWorker?: boolean;
    lowLatencyMode?: boolean;
    backBufferLength?: number;
    maxBufferLength?: number;
    maxMaxBufferLength?: number;
  };
  /** Video.js 추가 옵션 */
  videojsOptions?: any;
}

export interface QualityLevel {
  height: number;
  width: number;
  bitrate: number;
  level: number;
  name: string;
}

export interface VideoPlayerEvents {
  ready: () => void;
  play: () => void;
  pause: () => void;
  ended: () => void;
  timeupdate: (currentTime: number) => void;
  durationchange: (duration: number) => void;
  volumechange: (volume: number, muted: boolean) => void;
  seeking: () => void;
  seeked: () => void;
  waiting: () => void;
  canplay: () => void;
  canplaythrough: () => void;
  loadstart: () => void;
  loadeddata: () => void;
  loadedmetadata: () => void;
  progress: () => void;
  error: (error: any) => void;
  hlsManifestParsed: (event: any, data: any) => void;
  hlsLevelSwitched: (event: any, data: any) => void;
  hlsFragParsingError: (event: any, data: any) => void;
  qualitychange: (quality: QualityLevel) => void;
}

export type VideoPlayerEventType = keyof VideoPlayerEvents;

export interface VideoPlayerAPI {
  /** 비디오 재생 */
  play(): Promise<void>;
  /** 비디오 일시정지 */
  pause(): void;
  /** 현재 재생 시간 설정/반환 */
  currentTime(time?: number): number;
  /** 비디오 전체 길이 반환 */
  duration(): number;
  /** 음량 설정/반환 (0-1) */
  volume(vol?: number): number;
  /** 음소거 설정/반환 */
  muted(muted?: boolean): boolean;
  /** 전체화면 전환 */
  requestFullscreen(): void;
  /** 전체화면 종료 */
  exitFullscreen(): void;
  /** 비디오 소스 변경 */
  src(source: string | { src: string; type: string }[]): void;
  /** 포스터 설정 */
  poster(url?: string): string;
  /** 플레이어 제거 */
  dispose(): void;
  /** 품질 레벨 목록 반환 */
  getQualityLevels(): QualityLevel[];
  /** 품질 레벨 설정 */
  setQualityLevel(level: number): void;
  /** 자동 품질 조절 활성화/비활성화 */
  setAutoQuality(auto: boolean): void;
  /** 버퍼링 정보 반환 */
  buffered(): TimeRanges;
  /** 재생 가능 여부 반환 */
  readyState(): number;
  /** 네트워크 상태 반환 */
  networkState(): number;
  /** 에러 정보 반환 */
  error(): any;
}

export interface HLSInstance {
  loadSource(url: string): void;
  attachMedia(video: HTMLVideoElement): void;
  destroy(): void;
  on(event: string, callback: Function): void;
  off(event: string, callback: Function): void;
  levels: any[];
  currentLevel: number;
  autoLevelEnabled: boolean;
  startLoad(): void;
  recoverMediaError(): void;
}
