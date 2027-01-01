import { useState } from "react";
import { Link } from "react-router-dom";
import { divisionLabel } from "../lib/divisions";
import { tierLabel } from "../lib/league";
import { POINTS_FORMAT_LABELS, useLevelRules } from "../lib/levels";
import { LOCALE } from "../lib/dates";

// Ranking points (backend lib/rankingPoints): every format has a fixed table of points per
// place, times the level's multiplier. Points from lower levels count less once a player
// has moved up. The ranking is the sum over the last 12 months.

const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"}`;

export function RankingPointsInfo() {
    const [open, setOpen] = useState(false);
    const { data } = useLevelRules(open);

    // Highest level first, as players think of them.
    const levels = data ? [...data.levels.levels].reverse() : [];
    const weight = data?.levels.lowerLevelWeight ?? 0.5;

    return (
        <div className="bg-surface border border-line rounded-2xl shadow-sm">
            <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left">
                <span>
                    <span className="block text-sm font-bold text-ink">🏆 How ranking points and levels work</span>
                    <span className="block text-xs text-muted">Points per finishing place, times the level. Last 12 months.</span>
                </span>
                <span className="text-muted text-sm">{open ? "▲" : "▼"}</span>
            </button>
            {open && (
                <div className="px-4 pb-4 space-y-3 text-sm text-ink-2">
                    <p>
                        Every format has a fixed <b>table of points per place</b>. The points are multiplied by the
                        <b> level's multiplier</b>, so the harder the level, the more a place is worth. In team formats
                        both players get their team's points. Players or teams sharing a place share those places' points.
                        Points go to the first 16 players of an individual format and the first 8 teams of a team format.
                        A plain Americano is worth the least, then Team Americano, the Challengers and, at the top, the Masters.
                    </p>
                    <p>
                        Your total counts the points from your current level and above in full. Points from lower levels
                        count {Math.round(weight * 100)}% per level below, so moving up doesn't carry a lead you built against weaker players.
                    </p>
                    {data && (
                        <>
                            <div className="bg-canvas rounded-xl p-3 overflow-x-auto">
                                <p className="font-bold uppercase tracking-wide text-[10px] text-muted mb-1">Levels</p>
                                <table className="w-full text-xs tabular-nums min-w-[320px]">
                                    <thead className="text-muted">
                                        <tr><th className="text-left font-semibold">Level</th><th className="text-right font-semibold">Coefficient</th><th className="text-right font-semibold">Recommended</th><th className="text-right font-semibold">Points ×</th></tr>
                                    </thead>
                                    <tbody>
                                        {levels.map(l => (
                                            <tr key={l.division}>
                                                <td>{divisionLabel(l.division)}</td>
                                                <td className="text-right">{l.min}–{l.max}</td>
                                                <td className="text-right">{l.allowedMin}–{l.allowedMax}</td>
                                                <td className="text-right font-bold">×{l.multiplier}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="bg-canvas rounded-xl p-3 overflow-x-auto">
                                <p className="font-bold uppercase tracking-wide text-[10px] text-muted mb-1">Points per place (before the level multiplier)</p>
                                <table className="w-full text-xs tabular-nums">
                                    <tbody>
                                        {Object.entries(data.tables).map(([format, table]) => (
                                            <tr key={format} className="align-top">
                                                <td className="pr-3 py-0.5 whitespace-nowrap">{POINTS_FORMAT_LABELS[format] ?? format}</td>
                                                <td className="py-0.5 text-muted">
                                                    {table.map((v, i) => <span key={i} className="inline-block mr-2"><span className="text-[10px]">{ordinal(i + 1)}</span> <b className="text-ink">{v}</b></span>)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs text-muted">
                                League points are the league table × {data.coefficients.league} × the tier's coefficient
                                ({Object.entries(data.coefficients.leagueTier).map(([t, v]) => `${tierLabel(Number(t))} ×${v}`).join(", ")}).
                            </p>
                            <p className="text-xs text-muted">
                                The <b>level coefficient</b> (0–10) measures skill from match results: beating stronger opponents
                                raises it more, losing to weaker ones lowers it more. Only the win, draw or loss counts,
                                not the score, and winning more matches than you lose in a tournament never lowers it.
                                Each level has a recommended coefficient range; for now it's a guide, not a requirement to sign up.
                            </p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

type Award = {
    kind: "TOURNAMENT" | "LEAGUE";
    id: string;
    name: string;
    date: string | Date;
    type: string;
    format: string;
    division: number | null;
    tierLevel: number | null;
    groupName: string | null;
    place: number;
    fieldSize: number;
    basePoints: number;
    coefficient: number;
    points: number;
    weight: number;
    countedPoints: number;
};

// position: the player's place among everyone by the points earned at that level; events:
// how many tournaments (or league seasons) they come from.
type LevelTotal = { division: number | null; points: number; weight: number; counted: number; position?: number; events?: number };

// Where a player's ranking points come from: per level, then each result, newest first.
export function RankingBreakdown({ awards, byLevel, total, currentDivision }: {
    awards: Award[];
    byLevel: LevelTotal[];
    total: number;
    currentDivision: number;
}) {
    return (
        <section>
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-muted mb-1">Ranking points · last 12 months</h2>
            <p className="text-xs text-muted mb-3">#: place among all players by the points earned at that level. Tap a level for its standings.</p>
            {awards.length === 0 ? (
                <p className="text-muted text-sm">No ranking points in the last 12 months.</p>
            ) : (
                <div className="space-y-3">
                    <div className="bg-surface rounded-2xl border border-line overflow-hidden shadow-sm">
                        {byLevel.map(l => (
                            <Link
                                key={l.division ?? "league"}
                                to={l.division === null ? "/league" : `/division/${l.division}`}
                                className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-canvas text-sm hover:bg-canvas transition-colors"
                            >
                                <span className="flex items-center gap-3 min-w-0">
                                    {l.position !== undefined && (
                                        <span className="w-12 shrink-0 font-display text-lg font-bold text-ink tabular-nums" title="Place among everyone by the points earned at this level">
                                            #{l.position}
                                        </span>
                                    )}
                                    <span className="min-w-0">
                                        <span className="block text-ink font-semibold">
                                            {l.division === null ? "Act!ve Padel League" : divisionLabel(l.division)}
                                            {l.division === currentDivision && <span className="ml-2 text-[10px] font-bold uppercase text-[#FF4200]">current</span>}
                                        </span>
                                        {l.events !== undefined && (
                                            <span className="block text-xs text-muted">
                                                {l.events} {l.division === null ? (l.events === 1 ? "season" : "seasons") : (l.events === 1 ? "tournament" : "tournaments")}
                                            </span>
                                        )}
                                    </span>
                                </span>
                                <span className="tabular-nums text-right shrink-0">
                                    {l.weight < 1 && <span className="text-xs text-muted mr-2">{Math.round(l.points)} × {l.weight}</span>}
                                    <b>{Math.round(l.counted)}</b>
                                </span>
                            </Link>
                        ))}
                        <div className="flex justify-between px-4 py-3 bg-canvas text-sm font-bold">
                            <span>Total</span>
                            <span className="text-[#FF4200] tabular-nums">{Math.round(total)} pts</span>
                        </div>
                    </div>
                    <div className="bg-surface rounded-2xl border border-line overflow-hidden shadow-sm">
                        {awards.map((a, i) => (
                            <Link
                                key={`${a.id}-${i}`}
                                to={a.kind === "LEAGUE" ? `/league/${a.id}` : `/tournament/${a.id}`}
                                className="flex items-center gap-3 px-4 py-3 border-b border-canvas last:border-0 hover:bg-canvas"
                            >
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-ink truncate">{a.name}</p>
                                    <p className="text-xs text-muted">
                                        {new Date(a.date).toLocaleDateString(LOCALE, { day: "numeric", month: "short", year: "numeric" })}
                                        {" · expires "}{new Date(new Date(a.date).getTime() + 365 * 86_400_000).toLocaleDateString(LOCALE, { day: "numeric", month: "short", year: "numeric" })}
                                        {" · "}#{a.place} of {a.kind === "LEAGUE" ? `group ${a.groupName} (${a.fieldSize / 2} teams)` : `${a.fieldSize} players`}
                                        {" · "}{a.kind === "LEAGUE" ? tierLabel(a.tierLevel!) : `${divisionLabel(a.division!)} · ${POINTS_FORMAT_LABELS[a.format] ?? a.format}`}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-sm font-bold text-[#FF4200] tabular-nums">+{Math.round(a.countedPoints)}</p>
                                    <p className="text-[10px] text-muted tabular-nums">
                                        {a.basePoints} × {Math.round(a.coefficient * 100) / 100}{a.weight < 1 && ` × ${a.weight}`}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
