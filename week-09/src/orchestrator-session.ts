export interface OrchestratorSession {
  lastMarketSummary?: string;
  lastRecommendation?: string;
}

const sessions =
  new Map<string, OrchestratorSession>();

export function getOrchestratorSession(
  userId: string
): OrchestratorSession {
  if (!sessions.has(userId)) {
    sessions.set(userId, {});
  }

  return sessions.get(userId)!;
}

export function updateOrchestratorSession(
  userId: string,
  updates: Partial<OrchestratorSession>
): OrchestratorSession {
  const current =
    getOrchestratorSession(userId);

  const updated = {
    ...current,
    ...updates,
  };

  sessions.set(
    userId,
    updated
  );

  return updated;
}