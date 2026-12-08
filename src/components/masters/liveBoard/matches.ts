import { isChallengerMatchScored, type ChallengerMatch } from "../../../lib/challenger";

// The most recently scored match (by its save time) and the group it was played in —
// null for a knockout match. `key` changes whenever a newer score is saved.
export function latestScoredMatch(rounds: { groupName: string | null; matches: (ChallengerMatch & { scoredAt?: string | Date | null })[] }[]) {
    let best: { key: string; groupName: string | null; at: number } | null = null;
    for (const round of rounds) {
        for (const m of round.matches) {
            if (!m.scoredAt || !isChallengerMatchScored(m)) continue;
            const at = new Date(m.scoredAt).getTime();
            if (!best || at > best.at) best = { key: `${m.id}@${at}`, groupName: round.groupName, at };
        }
    }
    return best;
}
