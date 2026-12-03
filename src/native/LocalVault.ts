import { NativeModules, Platform } from 'react-native';
import {
  ConsentPreferences,
  GameState,
  MentalHealthProfile,
  StorageInfo,
} from '../types/mentalHealth';

interface NativeLocalVault {
  saveProfile(profileJson: string): Promise<string>;
  loadProfile(): Promise<string | null>;
  saveConsent(consentJson: string): Promise<string>;
  loadConsent(): Promise<string | null>;
  saveGameState(gameStateJson: string): Promise<string>;
  loadGameState(): Promise<string | null>;
  saveGeminiApiKey(apiKey: string): Promise<boolean>;
  loadGeminiApiKey(): Promise<string | null>;
  deleteAllData(): Promise<boolean>;
  getStorageInfo(): Promise<StorageInfo>;
}

const nativeVault: NativeLocalVault | undefined =
  Platform.OS === 'android' ? NativeModules.LocalVault : undefined;

let memoryProfileJson: string | null = null;
let memoryConsentJson: string | null = null;
let memoryGameJson: string | null = null;
let memoryApiKey: string | null = null;
let memoryUpdatedAt: string | null = null;

export const LocalVault = {
  async saveProfile(profile: MentalHealthProfile): Promise<string> {
    const json = JSON.stringify(profile);
    if (nativeVault) {
      return nativeVault.saveProfile(json);
    }
    memoryProfileJson = json;
    memoryUpdatedAt = new Date().toISOString();
    return memoryUpdatedAt;
  },

  async loadProfile(): Promise<MentalHealthProfile | null> {
    const raw = nativeVault
      ? await nativeVault.loadProfile()
      : memoryProfileJson;
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as MentalHealthProfile;
    } catch {
      return null;
    }
  },

  async saveConsent(consent: ConsentPreferences): Promise<string> {
    const json = JSON.stringify(consent);
    if (nativeVault) {
      return nativeVault.saveConsent(json);
    }
    memoryConsentJson = json;
    memoryUpdatedAt = new Date().toISOString();
    return memoryUpdatedAt;
  },

  async loadConsent(): Promise<ConsentPreferences | null> {
    const raw = nativeVault
      ? await nativeVault.loadConsent()
      : memoryConsentJson;
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as ConsentPreferences;
    } catch {
      return null;
    }
  },

  async saveGameState(state: GameState): Promise<string> {
    const json = JSON.stringify(state);
    if (nativeVault) {
      return nativeVault.saveGameState(json);
    }
    memoryGameJson = json;
    memoryUpdatedAt = new Date().toISOString();
    return memoryUpdatedAt;
  },

  async loadGameState(): Promise<GameState | null> {
    const raw = nativeVault
      ? await nativeVault.loadGameState()
      : memoryGameJson;
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as GameState;
    } catch {
      return null;
    }
  },

  async saveGeminiApiKey(apiKey: string): Promise<boolean> {
    const trimmed = apiKey.trim();
    if (nativeVault) {
      return nativeVault.saveGeminiApiKey(trimmed);
    }
    memoryApiKey = trimmed.length > 0 ? trimmed : null;
    return true;
  },

  async loadGeminiApiKey(): Promise<string | null> {
    if (nativeVault) {
      return nativeVault.loadGeminiApiKey();
    }
    return memoryApiKey;
  },

  async deleteAllData(): Promise<boolean> {
    if (nativeVault) {
      return nativeVault.deleteAllData();
    }
    memoryProfileJson = null;
    memoryConsentJson = null;
    memoryGameJson = null;
    memoryApiKey = null;
    memoryUpdatedAt = null;
    return true;
  },

  async getStorageInfo(): Promise<StorageInfo> {
    if (nativeVault) {
      return nativeVault.getStorageInfo();
    }
    return {
      hasStoredProfile: memoryProfileJson !== null,
      lastUpdatedIso: memoryUpdatedAt,
      storageEngine: 'In-Memory Fallback (Non-Android)',
    };
  },
};
