import { PLAYLIST } from "./data.js";

export class MusicPlayer {
  constructor() {
    this.tracks = PLAYLIST;
    this.index = 0;
    this.isPlaying = false;
    this.volume = 0.6;
    this.audio = new Audio();
    this.audio.volume = this.volume;
    this.audio.preload = "none";
    this.hasAudioError = false;

    this.audio.addEventListener("ended", () => this.next());
    this.audio.addEventListener("error", () => {
      this.hasAudioError = true;
      this.isPlaying = false;
    });
  }

  getCurrentTrack() {
    return this.tracks[this.index];
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
  }

  async playTrack(index = 0) {
    this.index = index % this.tracks.length;
    const track = this.getCurrentTrack();
    this.hasAudioError = false;
    this.audio.src = track.file;
    try {
      await this.audio.play();
      this.isPlaying = true;
      return { playing: true, track, fallback: false };
    } catch {
      this.hasAudioError = true;
      this.isPlaying = false;
      return { playing: false, track, fallback: true };
    }
  }

  async togglePlay() {
    const track = this.getCurrentTrack();
    if (this.isPlaying) {
      this.pause();
      return { playing: false, track, fallback: this.hasAudioError };
    }
    return this.playTrack(this.index);
  }

  next() {
    this.index = (this.index + 1) % this.tracks.length;
    if (this.isPlaying) {
      this.audio.src = this.getCurrentTrack().file;
      this.audio.play().catch(() => {
        this.hasAudioError = true;
        this.isPlaying = false;
      });
    }
    return this.getCurrentTrack();
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value)));
    this.audio.volume = this.volume;
  }
}
