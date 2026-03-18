import { TutorResponse } from '../types/conversation';

const BASE_URL = 'https://grandma-english.onrender.com';

export async function sendVoiceMessage(
  audioUri: string,
  history: string[] = []
): Promise<TutorResponse> {
  const formData = new FormData();

  formData.append('history', JSON.stringify(history));
  formData.append('audio', {
    uri: audioUri,
    name: 'recording.m4a',
    type: 'audio/mp4',
  } as any);

  const response = await fetch(`${BASE_URL}/voice-chat`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to get voice response from server');
  }

  return response.json();
}