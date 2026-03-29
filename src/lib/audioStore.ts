// Simple module-level store to pass audio data between pages
let pendingAudioBuffer: AudioBuffer | null = null;
let pendingMode: 'real-time' | 'upload' = 'real-time';

export function setPendingAudio(buffer: AudioBuffer, mode: 'real-time' | 'upload') {
  pendingAudioBuffer = buffer;
  pendingMode = mode;
}

export function getPendingAudio() {
  return { buffer: pendingAudioBuffer, mode: pendingMode };
}

export function clearPendingAudio() {
  pendingAudioBuffer = null;
}
