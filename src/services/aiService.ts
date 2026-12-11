
const AI_BACKEND_URL =
  'https://vitaloop-ai-backend.vitaloop-thakshi.workers.dev';

export type AIChatRole = 'user' | 'model';

export interface AIChatMessage {
  role: AIChatRole;
  text: string;
}

export interface WellnessSummary {
  water: {
    totalMl: number;
    averageDailyMl: number;
    daysLogged: number;
  };
  exercise: {
    totalMinutes: number;
    sessions: number;
    daysLogged: number;
  };
  sleep: {
    totalMinutes: number;
    averageHours: number;
    daysLogged: number;
  };
  meals: {
    totalCalories: number;
    mealsLogged: number;
    averageDailyCalories: number;
  };
  mood: {
    mostCommon: string;
    averageEnergy: number;
    daysLogged: number;
  };
}

interface SendAIMessageParams {
  idToken: string;
  message: string;
  wellnessSummary: WellnessSummary;
  history: AIChatMessage[];
}

interface AIBackendResponse {
  success: boolean;
  reply?: string;
  response?: string;
  text?: string;
  message?: string;
}

// Send a message to the VitaLoop AI backend
export const sendAIMessage = async ({
  idToken,
  message,
  wellnessSummary,
  history,
}: SendAIMessageParams): Promise<string> => {
  try {
    const response = await fetch(`${AI_BACKEND_URL}/chat`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },

      body: JSON.stringify({
        message: message.trim(),
        wellnessSummary,
        history: history.slice(-8),
      }),
    });

    const result: AIBackendResponse = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Unable to get a response from AI Assistant.',
      );
    }

    const reply = result.reply || result.response || result.text;

    if (!reply || typeof reply !== 'string') {
      throw new Error('AI Assistant returned an invalid response.');
    }

    return reply;
  } catch (error) {
    console.error('AI Service Error:', error);

    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Something went wrong. Please try again.');
  }
};
