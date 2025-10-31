import { Task } from './storage';

interface CloudRankedTask {
  id: string;
  title: string;
  score: number;
  reason: string;
}

export interface CloudAIResponse {
  nextUp: CloudRankedTask[];
  suggestions: { id: string; title: string; description: string; priority: number; reasoning: string; confidence: number }[];
  quickPlan: {
    now: CloudRankedTask[];
    laterToday: CloudRankedTask[];
    thisWeek: CloudRankedTask[];
  };
  insights?: string[];
  productivityScore?: number;
}

const ENDPOINT = process.env.EXPO_PUBLIC_AI_ENDPOINT;
const OPENAI_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

export async function fetchCloudInsights(tasks: Task[], abortSignal?: AbortSignal): Promise<CloudAIResponse | null> {
  if (!ENDPOINT && !OPENAI_KEY) return null;

  const payload = {
    tasks,
    context: {
      app: 'FocusFlowAI',
      version: 1,
    },
  };

  try {
    if (ENDPOINT) {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortSignal,
      });
      if (!res.ok) return null;
      return (await res.json()) as CloudAIResponse;
    }

    // Example OpenAI JSON mode request (simple, optional)
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are a productivity coach. Given tasks, produce a JSON with fields: nextUp (id,title,score,reason), suggestions (id,title,description,priority,reasoning,confidence 0..1), quickPlan (now,laterToday,thisWeek arrays of ranked tasks), insights (array of strings), productivityScore (0..100). Keep IDs from input tasks where possible.',
          },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      }),
      signal: abortSignal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    return JSON.parse(content) as CloudAIResponse;
  } catch (e) {
    return null;
  }
}


