import {
    RecordingPresets,
    requestRecordingPermissionsAsync,
    setAudioModeAsync,
    useAudioRecorder,
    useAudioRecorderState,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import React, { useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MessageBubble from '../components/MessageBubble';
import { sendVoiceMessage } from '../services/api';
import { ChatMessage } from '../types/conversation';

function buildAssistantMessage(reply: string): ChatMessage {
  return {
    id: `${Date.now()}-assistant`,
    role: 'assistant',
    content: reply,
  };
}

export default function ConversationScreen() {
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('Tap the mic and speak.');
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I am your English friend. Tap the microphone and say one sentence.',
    },
  ]);

  const flatListRef = useRef<FlatList<ChatMessage>>(null);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const history = useMemo(() => {
    return messages.map((m) => {
      if (m.role === 'user') {
        return m.corrected || m.original || m.content;
      }
      return m.content;
    });
  }, [messages]);

  const speakReply = (text: string) => {
    Speech.stop();
    Speech.speak(text, {
      rate: 0.82,
      pitch: 1,
      language: 'en-US',
    });
  };

  const startRecording = async () => {
    if (loading || recorderState.isRecording) return;

    try {
      const permission = await requestRecordingPermissionsAsync();

      if (!permission.granted) {
        setStatusText('Microphone permission is needed.');
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await recorder.prepareToRecordAsync();
      recorder.record();
      setStatusText('Listening...');
    } catch (error) {
      console.error('Start recording error:', error);
      setStatusText('Could not start recording.');
    }
  };

  const stopRecording = async () => {
    if (!recorderState.isRecording || loading) return;

    try {
      setLoading(true);
      setStatusText('Processing your voice...');

      await recorder.stop();

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      if (!recorder.uri) {
        setStatusText('No recording found.');
        setLoading(false);
        return;
      }

      const data = await sendVoiceMessage(recorder.uri, history);

      const userMessage: ChatMessage = {
        id: `${Date.now()}-user`,
        role: 'user',
        original: data.user_original,
        corrected: data.user_corrected,
        explanation: data.short_explanation,
        content: data.user_original,
      };

      const assistantText = `${data.encouragement}. ${data.ai_reply}`;
      const assistantMessage = buildAssistantMessage(assistantText);

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setStatusText('Tap the mic and speak again.');

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 150);

      const spokenCorrection =
        data.mistake_type !== 'none'
          ? `Nice try. Say it like this: ${data.user_corrected}. ${data.short_explanation}. ${data.ai_reply}`
          : `Very good. ${data.user_corrected}. ${data.ai_reply}`;

      setLastSpokenText(spokenCorrection);
      speakReply(spokenCorrection);
    } catch (error) {
      console.error('Stop recording / voice processing error:', error);

      const fallbackText =
        'Sorry, I could not understand that. Please try again.';

      setMessages((prev) => [...prev, buildAssistantMessage(fallbackText)]);
      setStatusText('Try speaking again.');
      setLastSpokenText(fallbackText);
      speakReply(fallbackText);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = async () => {
    if (recorderState.isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const replayLastResponse = () => {
    if (!lastSpokenText) return;
    speakReply(lastSpokenText);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Conversation Practice</Text>
        <Text style={styles.subtitle}>{statusText}</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.footer}>
        <Pressable
          style={[
            styles.micButton,
            recorderState.isRecording ? styles.micButtonRecording : null,
            loading ? styles.disabledButton : null,
          ]}
          onPress={toggleRecording}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.micButtonText}>
              {recorderState.isRecording ? 'Stop' : 'Tap to Speak'}
            </Text>
          )}
        </Pressable>

        <Pressable
          style={[
            styles.replayButton,
            !lastSpokenText ? styles.disabledReplayButton : null,
          ]}
          onPress={replayLastResponse}
          disabled={!lastSpokenText}
        >
          <Text style={styles.replayButtonText}>Replay Correction</Text>
        </Pressable>

        <Text style={styles.helperText}>
          {recorderState.isRecording ? 'Recording now...' : 'No typing. Only voice.'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
    marginTop: 6,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  micButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 20,
    borderRadius: 18,
  },
  micButtonRecording: {
    backgroundColor: '#dc2626',
  },
  disabledButton: {
    opacity: 0.7,
  },
  micButtonText: {
    textAlign: 'center',
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  replayButton: {
    marginTop: 12,
    backgroundColor: '#ede9fe',
    paddingVertical: 16,
    borderRadius: 16,
  },
  disabledReplayButton: {
    opacity: 0.5,
  },
  replayButtonText: {
    textAlign: 'center',
    color: '#4c1d95',
    fontSize: 18,
    fontWeight: '700',
  },
  helperText: {
    marginTop: 10,
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 15,
  },
});