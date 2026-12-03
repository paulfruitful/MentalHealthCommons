import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SoundFX } from '../native/SoundFX';
import { chatWithMantee, testGeminiKey } from '../services/geminiAgent';
import { COLORS, RADII, SPACING } from '../theme/colors';
import { GameState, ManteeChatMessage } from '../types/mentalHealth';

interface ManteeChatScreenProps {
  apiKey: string | null;
  gameState: GameState;
  onSaveApiKey: (key: string) => Promise<void>;
  onBack: () => void;
}

const STARTER_PROMPTS = [
  'I feel stressed today',
  'Give me a 1-min reset',
  'Help me unwind',
  'Celebrate a small win',
];

export function ManteeChatScreen({
  apiKey,
  gameState,
  onSaveApiKey,
  onBack,
}: ManteeChatScreenProps) {
  const [showKeySetup, setShowKeySetup] = useState(!apiKey);
  const [keyInput, setKeyInput] = useState(apiKey ?? '');
  const [hideKey, setHideKey] = useState(true);
  const [testingKey, setTestingKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ManteeChatMessage[]>([
    {
      id: 'welcome_mantee',
      role: 'mantee',
      text: 'Hey friend! I’m Mantee. Tell me what’s on your mind — 1 sentence is plenty.',
      timestampIso: new Date().toISOString(),
    },
  ]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  const handleSaveAndTestKey = async () => {
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setKeyError('Paste your Gemini API key first.');
      return;
    }
    setTestingKey(true);
    setKeyError(null);
    try {
      await testGeminiKey(trimmed);
      await onSaveApiKey(trimmed);
      SoundFX.playReward();
      setShowKeySetup(false);
    } catch (err) {
      setKeyError(
        err instanceof Error
          ? err.message
          : 'Could not verify that key. Please check and try again.',
      );
    } finally {
      setTestingKey(false);
    }
  };

  const handleClearKey = async () => {
    SoundFX.playTap();
    setKeyInput('');
    setKeyError(null);
    await onSaveApiKey('');
    setShowKeySetup(true);
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? draft).trim();
    if (!text || sending || !apiKey) {
      return;
    }

    SoundFX.playTap();
    const userMsg: ManteeChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
      timestampIso: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!overrideText) {
      setDraft('');
    }
    setSending(true);

    try {
      const reply = await chatWithMantee(apiKey, nextHistory, gameState);
      SoundFX.playSuccess();
      setMessages(prev => [
        ...prev,
        {
          id: `m_${Date.now()}`,
          role: 'mantee',
          text: reply,
          timestampIso: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `m_err_${Date.now()}`,
          role: 'mantee',
          text:
            err instanceof Error
              ? `Oops, I couldn’t reach Gemini right now (${err.message}). Check your key or connection and try again.`
              : 'Oops, I couldn’t connect right now. Check your key or internet and try again.',
          timestampIso: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backPill}
          onPress={() => {
            SoundFX.playTap();
            onBack();
          }}
          accessibilityRole="button">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Mantee</Text>
          <View style={styles.aiPill}>
            <Text style={styles.aiPillText}>
              {apiKey ? 'Gemini Live' : 'BYOK Setup'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.keyPill}
          onPress={() => {
            SoundFX.playTap();
            setShowKeySetup(prev => !prev);
          }}
          accessibilityRole="button"
          accessibilityLabel="Gemini API Key Settings">
          <Text style={styles.keyPillText}>🔑</Text>
        </TouchableOpacity>
      </View>

      {showKeySetup ? (
        <ScrollView
          contentContainerStyle={styles.setupContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.setupCard}>
            <View style={styles.setupAvatar}>
              <Image
                source={require('../assets/mantee.png')}
                style={styles.avatarImg}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.setupTitle}>Bring Your Gemini Key</Text>
            <Text style={styles.setupBody}>
              Paste your own Gemini API key (from Google AI Studio) to chat
              with Mantee and generate fresh daily quiz questions. Stored
              privately on this phone only.
            </Text>

            <View style={styles.inputRow}>
              <TextInput
                style={styles.keyInput}
                value={keyInput}
                onChangeText={setKeyInput}
                placeholder="AIza..."
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry={hideKey}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.showBtn}
                onPress={() => setHideKey(prev => !prev)}
                accessibilityRole="button">
                <Text style={styles.showBtnText}>
                  {hideKey ? 'Show' : 'Hide'}
                </Text>
              </TouchableOpacity>
            </View>

            {keyError ? <Text style={styles.errorText}>{keyError}</Text> : null}

            <TouchableOpacity
              style={styles.saveKeyBtn}
              onPress={handleSaveAndTestKey}
              disabled={testingKey}
              accessibilityRole="button">
              {testingKey ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.saveKeyText}>Verify & Save Key</Text>
              )}
            </TouchableOpacity>

            {apiKey ? (
              <TouchableOpacity
                style={styles.removeKeyBtn}
                onPress={handleClearKey}
                accessibilityRole="button">
                <Text style={styles.removeKeyText}>Remove Saved Key</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </ScrollView>
      ) : (
        <>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.chatContent}
            onContentSizeChange={() =>
              scrollRef.current?.scrollToEnd({ animated: true })
            }
            showsVerticalScrollIndicator={false}>
            {messages.map(msg => {
              const isUser = msg.role === 'user';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.bubbleRow,
                    isUser ? styles.bubbleRowUser : styles.bubbleRowMantee,
                  ]}>
                  {!isUser ? (
                    <View style={styles.miniAvatar}>
                      <Image
                        source={require('../assets/mantee.png')}
                        style={styles.avatarImg}
                        resizeMode="contain"
                      />
                    </View>
                  ) : null}
                  <View
                    style={[
                      styles.bubble,
                      isUser ? styles.bubbleUser : styles.bubbleMantee,
                    ]}>
                    <Text
                      style={[
                        styles.bubbleText,
                        isUser
                          ? styles.bubbleTextUser
                          : styles.bubbleTextMantee,
                      ]}>
                      {msg.text}
                    </Text>
                  </View>
                </View>
              );
            })}

            {sending ? (
              <View style={styles.typingRow}>
                <ActivityIndicator size="small" color={COLORS.primaryGreen} />
                <Text style={styles.typingText}>Mantee is thinking...</Text>
              </View>
            ) : null}

            {messages.length <= 2 ? (
              <View style={styles.startersWrap}>
                {STARTER_PROMPTS.map(prompt => (
                  <TouchableOpacity
                    key={prompt}
                    style={styles.starterChip}
                    onPress={() => handleSend(prompt)}
                    accessibilityRole="button">
                    <Text style={styles.starterText}>{prompt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.composer}>
            <TextInput
              style={styles.chatInput}
              value={draft}
              onChangeText={setDraft}
              placeholder="Talk to Mantee..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              maxLength={400}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                (!draft.trim() || sending) && styles.sendBtnDisabled,
              ]}
              onPress={() => handleSend()}
              disabled={!draft.trim() || sending}
              accessibilityRole="button">
              <Text style={styles.sendText}>Send</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: RADII.lg,
    borderBottomRightRadius: RADII.lg,
  },
  backPill: {
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  backText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },
  aiPill: {
    backgroundColor: COLORS.brightYellow,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    marginTop: 2,
  },
  aiPillText: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: '800',
  },
  keyPill: {
    backgroundColor: COLORS.darkGreen,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPillText: {
    fontSize: 16,
  },
  setupContent: {
    padding: SPACING.lg,
  },
  setupCard: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderGreen,
    borderWidth: 1.5,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  setupAvatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: COLORS.softGreen,
    borderWidth: 2,
    borderColor: COLORS.brightYellow,
    padding: 8,
    marginBottom: SPACING.md,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  setupTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  setupBody: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  inputRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  keyInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.borderNeutral,
    borderWidth: 1.5,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  showBtn: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  showBtnText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  saveKeyBtn: {
    width: '100%',
    backgroundColor: COLORS.primaryGreen,
    paddingVertical: 14,
    borderRadius: RADII.md,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.brightYellow,
  },
  saveKeyText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  removeKeyBtn: {
    marginTop: SPACING.sm,
    paddingVertical: 8,
  },
  removeKeyText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  chatContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: SPACING.md,
    gap: 8,
  },
  bubbleRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleRowMantee: {
    justifyContent: 'flex-start',
  },
  miniAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.softGreen,
    padding: 3,
    borderWidth: 1.5,
    borderColor: COLORS.brightYellow,
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  bubbleMantee: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderGreen,
    borderWidth: 1.5,
  },
  bubbleUser: {
    backgroundColor: COLORS.primaryGreen,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 21,
  },
  bubbleTextMantee: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  bubbleTextUser: {
    color: COLORS.white,
    fontWeight: '600',
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
  },
  typingText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  startersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: SPACING.xs,
  },
  starterChip: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.warmYellow,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  starterText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderNeutral,
  },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.borderGreen,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.brightYellow,
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.borderNeutral,
    borderBottomColor: COLORS.borderNeutral,
  },
  sendText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
});
