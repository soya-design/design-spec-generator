export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AppState {
  currentStep: 1 | 2 | 3 | 4;
  prdContent: string | null;
  designGuideContent: string | null;
  prdFileName: string | null;
  designGuideFileName: string | null;
  generatedSpec: string | null;
  chatHistory: ChatMessage[];
  isGenerating: boolean;
  isRevising: boolean;
  error: string | null;
  apiKey: string;
}

export type AppAction =
  | { type: 'SET_PRD'; payload: { content: string; fileName: string } }
  | { type: 'SET_DESIGN_GUIDE'; payload: { content: string; fileName: string } }
  | { type: 'REMOVE_PRD' }
  | { type: 'REMOVE_DESIGN_GUIDE' }
  | { type: 'SET_API_KEY'; payload: string }
  | { type: 'START_GENERATING' }
  | { type: 'APPEND_SPEC'; payload: string }
  | { type: 'FINISH_GENERATING' }
  | { type: 'START_REVISING' }
  | { type: 'FINISH_REVISING'; payload: { revisedSpec: string; assistantMessage: string } }
  | { type: 'ADD_USER_MESSAGE'; payload: string }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'GO_TO_STEP'; payload: 1 | 2 | 3 | 4 }
  | { type: 'RESET' };

export interface GenerateRequest {
  prdContent: string;
  designGuideContent: string;
  apiKey?: string;
}

export interface ReviseRequest {
  currentSpec: string;
  prdContent: string;
  designGuideContent: string;
  chatHistory: ChatMessage[];
  userMessage: string;
  apiKey?: string;
}

export interface ReviseResponse {
  revisedSpec: string;
  assistantMessage: string;
}
