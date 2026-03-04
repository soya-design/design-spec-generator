import { createClient, streamGenerate } from '@/lib/claude';
import { GENERATE_SYSTEM_PROMPT, buildGenerateUserPrompt } from '@/lib/prompts';
import type { GenerateRequest } from '@/lib/types';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body: GenerateRequest = await request.json();
    const { prdContent, designGuideContent, apiKey } = body;

    if (!prdContent || !designGuideContent) {
      return Response.json({ error: 'PRD와 Design Guide가 필요합니다.' }, { status: 400 });
    }

    const client = createClient(apiKey);
    const userPrompt = buildGenerateUserPrompt(prdContent, designGuideContent);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamGenerate(client, GENERATE_SYSTEM_PROMPT, userPrompt)) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Unknown error';
          controller.enqueue(encoder.encode(`\n\n[오류: ${message}]`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return Response.json({ error: message }, { status: 500 });
  }
}
