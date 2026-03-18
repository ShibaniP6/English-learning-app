export type TutorResponse = {
  user_original: string;
  user_corrected: string;
  mistake_type: string;
  short_explanation: string;
  ai_reply: string;
  encouragement: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  original?: string;
  corrected?: string;
  explanation?: string;
  content: string;
};