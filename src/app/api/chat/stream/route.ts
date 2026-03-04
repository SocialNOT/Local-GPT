
import { ai } from '@/ai/genkit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { prompt, systemInstructions } = await req.json();

    const { stream } = ai.generateStream({
      prompt: `System Instructions: ${systemInstructions}\n\nUser Prompt: ${prompt}`,
    });

    const responseStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.text) {
              controller.enqueue(new TextEncoder().encode(chunk.text));
            }
          }
        } catch (err) {
          console.error('Streaming error:', err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to initialize stream' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
