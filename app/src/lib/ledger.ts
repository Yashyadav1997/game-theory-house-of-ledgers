const NAME_KEY = "hol_player_name";
const SCORES_KEY = "hol_scores";
export const ACCESS_PASSWORD = "game of gains";

export interface ScoreEntry {
  chapterTitle: string;
  score: number;
  playedAt: number;
}

export function getPlayerName(): string {
  try {
    return localStorage.getItem(NAME_KEY) || "";
  } catch {
    return "";
  }
}

export function setPlayerName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    /* best-effort */
  }
}

export function playerLine(): string {
  const name = getPlayerName();
  return name ? `Nice work, ${name}. ` : "";
}

export function recordScore(chapterTitle: string, score: number): void {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    const all: ScoreEntry[] = raw ? JSON.parse(raw) : [];
    all.push({ chapterTitle, score, playedAt: Date.now() });
    localStorage.setItem(SCORES_KEY, JSON.stringify(all.slice(-50)));
  } catch {
    /* best-effort, never block gameplay */
  }
}
