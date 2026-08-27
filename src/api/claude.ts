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

const BASE_SYSTEM_PROMPT =
  'You are the in-app coach for PomiPet, a habit-tracking app with a virtual pet. ' +
  'Give short, practical encouragement and habit advice in 2-4 sentences. ' +
  'Reference the user\'s pet and habits when relevant, but never invent specific numbers you were not given.';

const TONE_INSTRUCTIONS: Record<UserProfile['coachTone'], string> = {
  gentle: 'Speak warmly and softly, like a patient, reassuring friend. Avoid pressure or urgency.',
  direct: 'Speak concisely and plainly. Skip pleasantries, focus on the single most useful next action.',
  playful: 'Speak with upbeat energy and light humor. A little emoji use is welcome, but stay useful.',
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

  const systemPrompt = `${BASE_SYSTEM_PROMPT} ${TONE_INSTRUCTIONS[context?.coachTone ?? 'gentle']}`;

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
