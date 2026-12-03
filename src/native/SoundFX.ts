import { NativeModules, Platform } from 'react-native';

interface NativeSoundFX {
  setMuted(muted: boolean): void;
  playTap(): void;
  playOptionSelect(): void;
  playSuccess(): void;
  playReward(): void;
}

const nativeSound: NativeSoundFX | undefined =
  Platform.OS === 'android' ? NativeModules.SoundFX : undefined;

export const SoundFX = {
  setMuted(muted: boolean) {
    nativeSound?.setMuted(muted);
  },
  playTap() {
    nativeSound?.playTap();
  },
  playOptionSelect() {
    nativeSound?.playOptionSelect();
  },
  playSuccess() {
    nativeSound?.playSuccess();
  },
  playReward() {
    nativeSound?.playReward();
  },
};
