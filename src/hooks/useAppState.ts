'use client';

import { useReducer } from 'react';
import type { AppState, AppAction } from '@/lib/types';

const initialState: AppState = {
  currentStep: 1,
  prdContent: null,
  designGuideContent: null,
  prdFileName: null,
  designGuideFileName: null,
  generatedSpec: null,
  chatHistory: [],
  isGenerating: false,
  isRevising: false,
  error: null,
  apiKey: '',
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PRD':
      return { ...state, prdContent: action.payload.content, prdFileName: action.payload.fileName, error: null };
    case 'SET_DESIGN_GUIDE':
      return { ...state, designGuideContent: action.payload.content, designGuideFileName: action.payload.fileName, error: null };
    case 'REMOVE_PRD':
      return { ...state, prdContent: null, prdFileName: null };
    case 'REMOVE_DESIGN_GUIDE':
      return { ...state, designGuideContent: null, designGuideFileName: null };
    case 'SET_API_KEY':
      return { ...state, apiKey: action.payload };
    case 'START_GENERATING':
      return { ...state, isGenerating: true, generatedSpec: '', currentStep: 2, error: null };
    case 'APPEND_SPEC':
      return { ...state, generatedSpec: (state.generatedSpec || '') + action.payload };
    case 'FINISH_GENERATING':
      return { ...state, isGenerating: false, currentStep: 3 };
    case 'START_REVISING':
      return { ...state, isRevising: true, error: null };
    case 'FINISH_REVISING':
      return {
        ...state,
        isRevising: false,
        generatedSpec: action.payload.revisedSpec,
        chatHistory: [
          ...state.chatHistory,
          { role: 'assistant', content: action.payload.assistantMessage },
        ],
      };
    case 'ADD_USER_MESSAGE':
      return {
        ...state,
        chatHistory: [...state.chatHistory, { role: 'user', content: action.payload }],
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isGenerating: false, isRevising: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'GO_TO_STEP':
      return { ...state, currentStep: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function useAppState() {
  return useReducer(appReducer, initialState);
}
