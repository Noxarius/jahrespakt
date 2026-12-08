// "Zupf am Seil": fixed sentences only – no free text between users.
export const NUDGE_MESSAGES = {
  "mit-dir": "Ich zieh mit dir – weiter geht's!",
  stark: "Stark, wie du dranbleibst!",
  "kleine-schritte": "Kleine Schritte zählen auch.",
  neustart: "Neustart? Ich bin am Seil.",
} as const;

export type NudgeCode = keyof typeof NUDGE_MESSAGES;
export const NUDGE_CODES = Object.keys(NUDGE_MESSAGES) as NudgeCode[];

export type IncomingNudge = { id: string; code: NudgeCode; fromName: string };
