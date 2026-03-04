'use client';

import { useCallback, useState } from 'react';
import { useAppState } from '@/hooks/useAppState';
import StepIndicator from '@/components/StepIndicator';
import FileUploader from '@/components/FileUploader';
import MarkdownPreview from '@/components/MarkdownPreview';
import HtmlPreview from '@/components/HtmlPreview';
import ChatPanel from '@/components/ChatPanel';
import DownloadButtons from '@/components/DownloadButtons';
import type { ReviseResponse } from '@/lib/types';

export default function Home() {
  const [state, dispatch] = useAppState();
  const [previewTab, setPreviewTab] = useState<'markdown' | 'html'>('markdown');

  const handleGenerate = useCallback(async () => {
    if (!state.prdContent || !state.designGuideContent) return;

    dispatch({ type: 'START_GENERATING' });

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prdContent: state.prdContent,
          designGuideContent: state.designGuideContent,
          apiKey: state.apiKey || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || '생성 실패');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('스트리밍을 시작할 수 없습니다.');

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        dispatch({ type: 'APPEND_SPEC', payload: text });
      }

      dispatch({ type: 'FINISH_GENERATING' });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : '알 수 없는 오류' });
    }
  }, [state.prdContent, state.designGuideContent, state.apiKey, dispatch]);

  const handleRevise = useCallback(async (message: string) => {
    if (!state.generatedSpec || !state.prdContent || !state.designGuideContent) return;

    dispatch({ type: 'ADD_USER_MESSAGE', payload: message });
    dispatch({ type: 'START_REVISING' });

    try {
      const res = await fetch('/api/revise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentSpec: state.generatedSpec,
          prdContent: state.prdContent,
          designGuideContent: state.designGuideContent,
          chatHistory: state.chatHistory,
          userMessage: message,
          apiKey: state.apiKey || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || '수정 실패');
      }

      const data: ReviseResponse = await res.json();
      dispatch({ type: 'FINISH_REVISING', payload: data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : '알 수 없는 오류' });
    }
  }, [state.generatedSpec, state.prdContent, state.designGuideContent, state.chatHistory, state.apiKey, dispatch]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">
            디자인 스펙 생성기
          </h1>
          {state.currentStep > 1 && (
            <button
              onClick={() => dispatch({ type: 'RESET' })}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              처음부터
            </button>
          )}
        </div>
        <StepIndicator currentStep={state.currentStep} />
      </header>

      {/* Error */}
      {state.error && (
        <div className="max-w-4xl mx-auto px-6 mt-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
            <span>{state.error}</span>
            <button onClick={() => dispatch({ type: 'CLEAR_ERROR' })} className="text-red-400 hover:text-red-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Step 1: Upload */}
        {state.currentStep === 1 && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">문서 업로드</h2>
              <p className="text-gray-500 text-sm">
                PRD와 Design Guide를 업로드하면 3인 전문가 팀이 디자인 스펙을 생성합니다.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FileUploader
                label="PRD"
                description=".md 또는 .txt 파일"
                fileName={state.prdFileName}
                onFile={(content, fileName) => dispatch({ type: 'SET_PRD', payload: { content, fileName } })}
                onRemove={() => dispatch({ type: 'REMOVE_PRD' })}
              />
              <FileUploader
                label="Design Guide"
                description=".md 또는 .txt 파일"
                fileName={state.designGuideFileName}
                onFile={(content, fileName) => dispatch({ type: 'SET_DESIGN_GUIDE', payload: { content, fileName } })}
                onRemove={() => dispatch({ type: 'REMOVE_DESIGN_GUIDE' })}
              />
            </div>

            {/* API Key */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                API Key <span className="text-gray-400 font-normal">(서버에 미설정 시 필수)</span>
              </label>
              <input
                type="password"
                value={state.apiKey}
                onChange={(e) => dispatch({ type: 'SET_API_KEY', payload: e.target.value })}
                placeholder="sk-ant-..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Vercel 환경변수로 설정된 경우 비워두세요. 입력한 키는 브라우저에만 저장됩니다.
              </p>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!state.prdContent || !state.designGuideContent}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              디자인 스펙 생성하기
            </button>
          </div>
        )}

        {/* Step 2: Generating */}
        {state.currentStep === 2 && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-1">스펙 생성 중...</h2>
              <p className="text-gray-500 text-sm">3인 전문가 팀이 디자인 스펙을 작성하고 있습니다.</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-8 min-h-[400px]">
              <div className={state.isGenerating ? 'generating-cursor' : ''}>
                <MarkdownPreview content={state.generatedSpec || ''} />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Review & Revise */}
        {state.currentStep === 3 && (
          <div className="grid grid-cols-[1fr_380px] gap-6 h-[calc(100vh-220px)]">
            <div className="bg-white rounded-xl border border-gray-200 p-8 overflow-y-auto">
              <MarkdownPreview content={state.generatedSpec || ''} />
            </div>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col">
              <ChatPanel
                chatHistory={state.chatHistory}
                isRevising={state.isRevising}
                onSendMessage={handleRevise}
                onFinalize={() => dispatch({ type: 'GO_TO_STEP', payload: 4 })}
              />
            </div>
          </div>
        )}

        {/* Step 4: Preview & Download */}
        {state.currentStep === 4 && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">완료!</h2>
                <p className="text-gray-500 text-sm">미리보기를 확인하고 파일을 다운로드하세요.</p>
              </div>
              <DownloadButtons markdown={state.generatedSpec || ''} />
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit mb-4">
              <button
                onClick={() => setPreviewTab('markdown')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  previewTab === 'markdown'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Markdown
              </button>
              <button
                onClick={() => setPreviewTab('html')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  previewTab === 'html'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                HTML Preview
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden" style={{ height: 'calc(100vh - 380px)' }}>
              {previewTab === 'markdown' ? (
                <div className="p-8 overflow-y-auto h-full">
                  <MarkdownPreview content={state.generatedSpec || ''} />
                </div>
              ) : (
                <HtmlPreview markdown={state.generatedSpec || ''} title="디자인 스펙" />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
