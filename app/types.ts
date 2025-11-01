
export type AppState =
  | 'idle'
  | 'initializing'
  | 'listening'
  | 'speaking'
  | 'error';

// FIX: Added missing ChatMessage type definition.
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}
