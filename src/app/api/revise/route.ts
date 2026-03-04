import { createClient, generateRevision } from '@/lib/claude';
import { REVISE_SYSTEM_PROMPT, buildReviseUserPrompt } from '@/lib/prompts';
import type { ReviseRequest } from '@/lib/types';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body: ReviseRequest = await request.json();
    const { currentSpec, prdContent, designGuideContent, chatHistory, userMessage, apiKey } = body;

    if (!currentSpec || !userMessage) {
      return Response.json({ error: '스펙과 수정 요청이 필요합니다.' }, { status: 400 });
    }

    const client = createClient(apiKey);

    // Build messages: include recent chat history (max 6) for context
    const recentHistory = chatHistory.slice(-6);
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    for (const msg of recentHistory) {
      messages.push({ role: msg.role, content: msg.content });
    }

    // Add current revision request
    const revisePrompt = buildReviseUserPrompt(currentSpec, prdContent, designGuideContent, userMessage);
    messages.push({ role: 'user', content: revisePrompt });

    const responseText = await generateRevision(client, REVISE_SYSTEM_PROMPT, messages);

    // Parse response
    let assistantMessage = '수정이 완료되었습니다.';
    let revisedSpec = currentSpec;

    const explanationMatch = responseText.match(/---EXPLANATION---\s*([\s\S]*?)(?=---SPEC---|$)/);
    const specMatch = responseText.match(/---SPEC---\s*([\s\S]*?)$/);

    if (explanationMatch) {
      assistantMessage = explanationMatch[1].trim();
    }
    if (specMatch) {
      revisedSpec = specMatch[1].trim();
    }

    // If markers aren't found, treat the whole response as the spec
    if (!explanationMatch && !specMatch) {
      revisedSpec = responseText;
    }

    return Response.json({ revisedSpec, assistantMessage });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return Response.json({ error: message }, { status: 500 });
  }
}
