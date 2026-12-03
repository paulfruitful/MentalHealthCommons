import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SplashScreen } from './src/components/SplashScreen';
import { FUN_QUIZZES } from './src/data/surveyData';
import { LocalVault } from './src/native/LocalVault';
import { SoundFX } from './src/native/SoundFX';
import { GovernanceScreen } from './src/screens/GovernanceScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ManteeChatScreen } from './src/screens/ManteeChatScreen';
import { ProfileResultScreen } from './src/screens/ProfileResultScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { RewardsScreen } from './src/screens/RewardsScreen';
import { generateManteeReflection } from './src/services/geminiAgent';
import { COLORS } from './src/theme/colors';
import {
  ConsentPreferences,
  DailyMoodOption,
  FunQuiz,
  GameState,
  MentalHealthProfile,
  StorageInfo,
} from './src/types/mentalHealth';
import {
  applyDailyCheckIn,
  applyQuizCompletion,
  DEFAULT_GAME_STATE,
} from './src/utils/gamification';
import { compileQuizProfile } from './src/utils/profileEngine';

type Route = 'home' | 'quiz' | 'result' | 'rewards' | 'governance' | 'mantee';

const DEFAULT_CONSENT: ConsentPreferences = {
  storeLocally: true,
  shareAnonymizedWithCommons: false,
  allowCommunityResearchAccess: false,
  updatedAtIso: new Date().toISOString(),
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [route, setRoute] = useState<Route>('home');

  const [geminiApiKey, setGeminiApiKey] = useState<string | null>(null);
  const [consent, setConsent] = useState<ConsentPreferences>(DEFAULT_CONSENT);
  const [gameState, setGameState] = useState<GameState>(DEFAULT_GAME_STATE);
  const [activeQuiz, setActiveQuiz] = useState<FunQuiz>(FUN_QUIZZES[0]);
  const [activeProfile, setActiveProfile] =
    useState<MentalHealthProfile | null>(null);
  const [storageInfo, setStorageInfo] = useState<StorageInfo>({
    hasStoredProfile: false,
    lastUpdatedIso: null,
    storageEngine: 'Initializing...',
  });

  const refreshVaultState = useCallback(async () => {
    const [storedConsent, storedProfile, storedGame, storedKey, info] =
      await Promise.all([
        LocalVault.loadConsent(),
        LocalVault.loadProfile(),
        LocalVault.loadGameState(),
        LocalVault.loadGeminiApiKey(),
        LocalVault.getStorageInfo(),
      ]);
    if (storedConsent) {
      setConsent(storedConsent);
    }
    if (storedProfile) {
      setActiveProfile(storedProfile);
    }
    if (storedGame) {
      setGameState(storedGame);
      SoundFX.setMuted(!storedGame.soundEnabled);
    }
    if (storedKey) {
      setGeminiApiKey(storedKey);
    }
    setStorageInfo(info);
  }, []);

  useEffect(() => {
    void refreshVaultState();
  }, [refreshVaultState]);

  const persistGame = async (next: GameState) => {
    setGameState(next);
    if (consent.storeLocally) {
      await LocalVault.saveGameState(next);
      setStorageInfo(await LocalVault.getStorageInfo());
    }
  };

  const handleSaveApiKey = async (key: string) => {
    const trimmed = key.trim();
    await LocalVault.saveGeminiApiKey(trimmed);
    setGeminiApiKey(trimmed.length > 0 ? trimmed : null);
  };

  const handleToggleSound = async () => {
    const nextEnabled = !gameState.soundEnabled;
    SoundFX.setMuted(!nextEnabled);
    if (nextEnabled) {
      SoundFX.playTap();
    }
    await persistGame({ ...gameState, soundEnabled: nextEnabled });
  };

  const handleDailyCheckIn = async (
    mood: DailyMoodOption,
    feelingTag: string,
  ) => {
    const { nextState } = applyDailyCheckIn(gameState, mood, feelingTag);
    await persistGame(nextState);
  };

  const handleStartQuiz = (quiz: FunQuiz) => {
    setActiveQuiz(quiz);
    setRoute('quiz');
  };

  const handleCompleteQuiz = async (
    quiz: FunQuiz,
    answers: Record<string, number>,
    selectedEmotions: string[],
  ) => {
    const { nextState, seedsAwarded } = applyQuizCompletion(gameState, quiz);
    let compiled = compileQuizProfile(
      quiz,
      answers,
      selectedEmotions,
      seedsAwarded,
    );

    if (geminiApiKey) {
      try {
        const aiTip = await generateManteeReflection(
          geminiApiKey,
          compiled,
          nextState,
        );
        compiled = { ...compiled, manteeTip: `Mantee says: ${aiTip}` };
      } catch {
        // Keep built-in Mantee tip on offline/API error
      }
    }

    setActiveProfile(compiled);

    if (consent.storeLocally) {
      await Promise.all([
        LocalVault.saveProfile(compiled),
        LocalVault.saveGameState(nextState),
      ]);
      setStorageInfo(await LocalVault.getStorageInfo());
    }
    setGameState(nextState);
    setRoute('result');
  };

  const handleUpdateConsent = async (patch: Partial<ConsentPreferences>) => {
    const next: ConsentPreferences = {
      ...consent,
      ...patch,
      updatedAtIso: new Date().toISOString(),
    };
    setConsent(next);
    await LocalVault.saveConsent(next);
    setStorageInfo(await LocalVault.getStorageInfo());
  };

  const handleDeleteAllData = async () => {
    await LocalVault.deleteAllData();
    setActiveProfile(null);
    setGeminiApiKey(null);
    setGameState(DEFAULT_GAME_STATE);
    SoundFX.setMuted(false);
    setConsent({
      ...DEFAULT_CONSENT,
      updatedAtIso: new Date().toISOString(),
    });
    setStorageInfo(await LocalVault.getStorageInfo());
    setRoute('home');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: COLORS.primaryGreen }}
        edges={['top']}>
        <StatusBar barStyle="light-content" />

        {route === 'home' ? (
          <HomeScreen
            gameState={gameState}
            hasGeminiKey={Boolean(geminiApiKey)}
            onToggleSound={handleToggleSound}
            onDailyCheckIn={handleDailyCheckIn}
            onStartQuiz={handleStartQuiz}
            onOpenRewards={() => setRoute('rewards')}
            onOpenGovernance={() => setRoute('governance')}
            onOpenManteeTalk={() => setRoute('mantee')}
          />
        ) : null}

        {route === 'mantee' ? (
          <ManteeChatScreen
            apiKey={geminiApiKey}
            gameState={gameState}
            onSaveApiKey={handleSaveApiKey}
            onBack={() => setRoute('home')}
          />
        ) : null}

        {route === 'quiz' ? (
          <QuizScreen
            quiz={activeQuiz}
            apiKey={geminiApiKey}
            gameState={gameState}
            onCancel={() => setRoute('home')}
            onComplete={handleCompleteQuiz}
          />
        ) : null}

        {route === 'result' && activeProfile ? (
          <ProfileResultScreen
            profile={activeProfile}
            onBackHome={() => setRoute('home')}
            onPlayAnother={() => setRoute('quiz')}
            onOpenGovernance={() => setRoute('governance')}
          />
        ) : null}

        {route === 'rewards' ? (
          <RewardsScreen
            gameState={gameState}
            onBack={() => setRoute('home')}
          />
        ) : null}

        {route === 'governance' ? (
          <GovernanceScreen
            consent={consent}
            profile={activeProfile}
            storageInfo={storageInfo}
            hasGeminiKey={Boolean(geminiApiKey)}
            onUpdateConsent={handleUpdateConsent}
            onDeleteAllData={handleDeleteAllData}
            onBack={() => setRoute('home')}
          />
        ) : null}

        {showSplash ? (
          <SplashScreen onFinish={() => setShowSplash(false)} />
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
