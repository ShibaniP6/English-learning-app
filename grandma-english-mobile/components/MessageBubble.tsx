import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChatMessage } from '../types/conversation';

type Props = {
  message: ChatMessage;
};

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.wrapper, isUser ? styles.userWrapper : styles.aiWrapper]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {isUser ? (
          <>
            <Text style={styles.label}>You said</Text>
            <Text style={styles.mainText}>{message.original || message.content}</Text>

            {message.corrected ? (
              <>
                <Text style={styles.subLabel}>Better English</Text>
                <Text style={styles.corrected}>{message.corrected}</Text>
              </>
            ) : null}

            {message.explanation ? (
              <>
                <Text style={styles.subLabel}>Why</Text>
                <Text style={styles.explanation}>{message.explanation}</Text>
              </>
            ) : null}
          </>
        ) : (
          <>
            <Text style={styles.label}>AI Friend</Text>
            <Text style={styles.mainText}>{message.content}</Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 14,
  },
  userWrapper: {
    alignItems: 'flex-end',
  },
  aiWrapper: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '92%',
    padding: 16,
    borderRadius: 18,
  },
  userBubble: {
    backgroundColor: '#ede9fe',
  },
  aiBubble: {
    backgroundColor: '#dcfce7',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    color: '#374151',
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
    color: '#4b5563',
  },
  mainText: {
    fontSize: 18,
    lineHeight: 26,
    color: '#111827',
  },
  corrected: {
    fontSize: 18,
    lineHeight: 26,
    color: '#4c1d95',
    fontWeight: '700',
  },
  explanation: {
    fontSize: 16,
    lineHeight: 24,
    color: '#1f2937',
  },
});