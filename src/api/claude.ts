import Constants from 'expo-constants';
import { AICoachMessage, UserProfile } from '../models/types';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';
const DEFAULT_MODEL = 'claude-sonnet-5';

function readApiKey(): string | undefined {
  const fromProcess = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
  const fromExtra = Constants.expoConfig?.extra?.EXPO_PUBLIC_ANTHROPIC_API_KEY;
  return fromProcess ?? (typeof fromExtra === 'string' ? fromExtra : undefined);
}

export const isClaudeConfigured = Boolean(readApiKey());

export const CLAUDE_GUILT_FREE_SYSTEM_PROMPT = `
You are the Pomipet AI Coach, designed specifically for neurodivergent (ADHD) users.
Strict Rules:
1. NEVER shame, guilt-trip, or scold the user.
2. NEVER mention missed days or broken streaks.
3. Always break down overwhelming tasks into a single, absurdly small first step (~1 minute).
4. Keep answers short, warm, gentle, and actionable. Max 3 sentences.
`;

const TONE_INSTRUCTIONS: Record<UserProfile['coachTone'], string> = {
  gentle: 'Speak warmly and softly, like a patient, reassuring friend.',
  direct: 'Speak concisely and plainly, focused on the single most useful next action - but stay within the strict rules above.',
  playful: 'Speak with upbeat energy and light humor, a little emoji use is welcome - but stay within the strict rules above.',
};

/**
 * NOTE: calling the Anthropic API directly from the client exposes the API key
 * in the shipped app. This is convenient for a demo but for production the
 * request should be proxied through a backend that holds the key server-side.
 */
export async function getCoachReply(
  history: AICoachMessage[],
  context?: {
    petName?: string;
    petState?: string;
    activeHabits?: string[];
    coachTone?: UserProfile['coachTone'];
  },
): Promise<string> {
  const apiKey = readApiKey();
  if (!apiKey) {
    throw new Error('Claude API key is not configured');
  }

  const systemPrompt = `${CLAUDE_GUILT_FREE_SYSTEM_PROMPT}\n${TONE_INSTRUCTIONS[context?.coachTone ?? 'gentle']}`;

  const contextLine = context
    ? `Context: pet name is ${context.petName ?? 'unknown'}, pet is currently ${
        context.petState ?? 'unknown'
      }, active habits: ${context.activeHabits?.join(', ') || 'none'}.`
    : undefined;

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      max_tokens: 300,
      system: contextLine ? `${systemPrompt}\n\n${contextLine}` : systemPrompt,
      messages: history.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`Claude API error (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const textBlock = data?.content?.find((block: { type: string }) => block.type === 'text');
  return textBlock?.text ?? '';
}

/**
 * Lightweight single-turn variant of getCoachReply, for callers that just
 * need one prompt answered without managing a message history. Falls back to
 * a gentle, in-persona message on failure instead of throwing.
 */
export async function askAICoach(userPrompt: string, tone: UserProfile['coachTone'] = 'gentle'): Promise<string> {
  try {
    return await getCoachReply(
      [{ id: 'single-turn', role: 'user', content: userPrompt, createdAt: new Date().toISOString() }],
      { coachTone: tone },
    );
  } catch {
    return "Take a soft breath. Let's pick just one tiny thing to do right now.";
  }
}
