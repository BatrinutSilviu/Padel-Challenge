import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { trpc } from "../trpc";
import type { RouterOutputs } from "../backendRouter";
import { NavBar } from "./NavBar";
import { memo, useEffect, useMemo, useState } from "react";
import { useAuth } from "../contexts/useAuth";
import { AccountStatusNotice } from "./auth/AccountStatus";

import { DIVISION_COLORS, divisionLabel, useDivisionDescriptions } from "../lib/divisions";
import { TournamentType, TOURNAMENT_TYPE_LABELS, spotsLeft } from "../lib/tournaments";
import { RankingPointsInfo } from "./RankingPointsInfo";
import { TournamentCard } from "./TournamentCard";
import { SupportContact } from "./SupportContact";
import { RecommendedLevel } from "./RecommendedLevel";
import { OpenMatches } from "./openMatches/OpenMatches";
import { useRankingSystem } from "../lib/ranking";
import { orderTools, useListOrder } from "../lib/listOrder";
import { formatCoefficient, useLevelRules } from "../lib/levels";
import { ListOrderToggle } from "./ListOrderToggle";
import { ProvisionalNote } from "./ProvisionalNote";
import { usePageTitle } from "../lib/usePageTitle";

type Tab = "divisions" | "matches" | "players" | "tournaments";

// Partner invitations waiting for the logged-in player: someone signed up and picked them as
// their partner; they join that tournament when they accept it on its page.
function PartnerInvitations() {
    const { token, playerId } = useAuth();
    const { data } = trpc.tournament.myInvitations.useQuery(undefined, { enabled: !!token && !!playerId });
    if (!data?.length) return null;
    return (
        <div className="space-y-2 mb-6">
            {data.map(inv => (
                <Link key={inv.tournament.id} to={`/tournament/${inv.tournament.id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#FF4200]/40 bg-surface px-4 py-3 shadow-sm hover:border-[#FF4200]">
                    <span className="text-sm text-ink min-w-0">
                        🤝 <span className="font-bold">{inv.from}</span> invited you to play together in <span className="font-bold [overflow-wrap:anywhere]">{inv.tournament.name}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-[#FF4200]">Answer →</span>
                </Link>
            ))}
        </div>
    );
}

export function HomePage() {
    usePageTitle();
    const [searchParams, setSearchParams] = useSearchParams();
    const tab = (searchParams.get("tab") as Tab) ?? "divisions";
    const setTab = (t: Tab) => setSearchParams({ tab: t });

    // The players list takes a moment to work out on the server: start fetching it as soon
    // as the home page is up, so the Players tab is usually ready when it's opened.
    const utils = trpc.useUtils();
    useEffect(() => {
        const id = setTimeout(() => { void utils.player.list.prefetch(); }, 500);
        return () => clearTimeout(id);
    }, [utils]);

    return (
        <div className="min-h-screen bg-canvas">
            <NavBar />
            <main className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-8 pb-24 sm:pb-8">
                {/* Four equal tabs that always fit: no sideways scrolling on a phone. */}
                <div role="tablist" className="grid grid-cols-4 sm:flex border-b border-line mb-6">
                    {(["divisions", "matches", "players", "tournaments"] as Tab[]).map(t => (
                        <button
                            key={t}
                            role="tab"
                            aria-selected={tab === t}
                            onClick={() => setTab(t)}
                            className={`min-w-0 sm:mr-8 py-3 -mb-px border-b-2 font-display text-[13px] min-[380px]:text-sm sm:text-base md:text-lg font-semibold uppercase tracking-normal sm:tracking-wider whitespace-nowrap transition-colors ${
                                tab === t
                                    ? "border-[#FF4200] text-ink"
                                    : "border-transparent text-muted hover:text-ink"
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                <AccountStatusNotice className="mb-6" />
                <PartnerInvitations />

                {tab === "divisions" && (
                    <>
                        <DivisionsTab />
                        <OpenSignups />
                    </>
                )}
                {tab === "matches" && <OpenMatches />}
                {tab === "players" && <PlayersTab />}
                {tab === "tournaments" && <TournamentsTab />}

                <div className="mt-6 space-y-3">
                    <SupportContact />
                    <p className="text-center text-xs text-muted flex flex-wrap justify-center gap-x-4 gap-y-1">
                        <Link to="/terms" className="py-2 hover:text-[#FF4200]">Termeni și condiții</Link>
                        <Link to="/declaration" className="py-2 hover:text-[#FF4200]">Declarație pe proprie răspundere</Link>
                        <Link to="/privacy" className="py-2 hover:text-[#FF4200]">Politica de confidențialitate (GDPR)</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}


type MySignup = RouterOutputs["tournament"]["mySignups"][number];

// Tournaments taking sign-ups, on the home tab under the divisions (the Tournaments tab
// lists them too); for a logged-in player, the ones they're already on say so.
function OpenSignups() {
    const { token } = useAuth();
    const { data } = trpc.tournament.list.useQuery();
    const { data: mine } = trpc.tournament.mySignups.useQuery(undefined, { enabled: !!token });
    const mySignups = new Map<string, MySignup>((token ? mine ?? [] : []).map(s => [s.tournamentId, s]));
    const openForSignup = (data ?? []).filter(t => t.status === "UPCOMING" && t.registrationOpen);

    return (
        <>
        {openForSignup.length > 0 && (
            <section className="space-y-2 mt-8">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-muted">Open for sign-up</h2>
                {openForSignup.map(t => {
                    const left = spotsLeft(t);
                    const mine = mySignups.get(t.id);
                    return (
                        <TournamentCard
                            key={t.id}
                            tournament={t}
                            highlight
                            aside={mine ? (
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap ${
                                    mine.confirmed ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                                }`}>
                                    {mine.confirmed ? "You're in" : "On waiting list"}
                                </span>
                            ) : (
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap ${
                                    left === 0 ? "bg-canvas text-muted" : "bg-[#FF4200] text-white"
                                }`}>
                                    {left === 0 ? "Waiting list" : "Join"}
                                </span>
                            )}
                        />
                    );
                })}
            </section>
        )}
        </>
    );
}

function DivisionsTab() {
    const { data, isPending } = trpc.division.list.useQuery();
    const describe = useDivisionDescriptions();
    // Each division's band of the 0–10 level coefficient (admin-editable level settings).
    const { data: rules } = useLevelRules();
    const band = (d: number) => rules?.levels.levels.find(l => l.division === d);
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {isPending && <p className="text-muted">Loading…</p>}
            {data?.map(({ division, playerCount }) => {
                const range = band(division);
                return (
                    <Link
                        key={division}
                        to={`/division/${division}`}
                        className="bg-surface rounded-2xl border border-line p-5 hover:border-[#FF4200]/40 hover:shadow-md transition-all group"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-base font-bold text-ink group-hover:text-[#FF4200] transition-colors">{divisionLabel(division)}</span>
                            {range && (
                                <span className="text-xs font-semibold text-ink-2 bg-canvas border border-line rounded-md px-2 py-0.5 tabular-nums" title="Level coefficient range">
                                    Coef. {range.min.toFixed(1)}–{range.max.toFixed(1)}
                                </span>
                            )}
                        </div>
                        {describe(division) && <p className="text-sm text-ink-2 leading-snug line-clamp-2 mb-1.5">{describe(division)}</p>}
                        <p className="text-sm text-muted font-medium">{playerCount} player{playerCount !== 1 ? "s" : ""}</p>
                    </Link>
                );
            })}
        </div>
    );
}


function initials(name: string) {
    return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}

type ListPlayer = RouterOutputs["player"]["list"][number];
// A row's position and ranks in both orders, so switching the order is only a class on the list
// (see .order-score / .order-coef in index.css) — no re-render, no rows moved.
type Placed = { player: ListPlayer; pos: { score: number; coef: number }; div: { score: number; coef: number }; overall: { score: number; coef: number } };
type PlayerGroup = { division: number; rows: Placed[] };

function PlayersTab() {
    const { data, isPending } = trpc.player.list.useQuery();
    const { unit } = useRankingSystem();
    const { order, setOrder, isPoints, scoreLabel } = useListOrder();
    const [genderFilter, setGenderFilter] = useState<"ALL" | "MALE" | "FEMALE">("ALL");
    const [search, setSearch] = useState("");

    // Both orders worked out at once, only when the list or a filter changes.
    const groups = useMemo(() => {
        if (!data) return null;
        const byScore = orderTools("SCORE", isPoints), byCoef = orderTools("COEFFICIENT", isPoints);
        const overallScore = byScore.ranks([...data].sort(byScore.compare));
        const overallCoef = byCoef.ranks([...data].sort(byCoef.compare));
        const q = search.toLowerCase();
        const filtered = data
            .filter(p => genderFilter === "ALL" || p.gender === genderFilter)
            .filter(p => p.name.toLowerCase().includes(q));
        return [1, 2, 3, 4, 5, 6].map((d): PlayerGroup => {
            const inScore = filtered.filter(p => p.division === d).sort(byScore.compare);
            const inCoef = [...inScore].sort(byCoef.compare);
            const posCoef = new Map(inCoef.map((p, i) => [p.id, i]));
            const divScore = byScore.ranks(inScore), divCoef = byCoef.ranks(inCoef);
            return {
                division: d,
                rows: inScore.map((player, i) => ({
                    player,
                    pos: { score: i, coef: posCoef.get(player.id)! },
                    div: { score: divScore.get(player.id)!, coef: divCoef.get(player.id)! },
                    overall: { score: overallScore.get(player.id)!, coef: overallCoef.get(player.id)! },
                })),
            };
        }).filter(g => g.rows.length > 0);
    }, [data, isPoints, genderFilter, search]);

    if (isPending) return <p className="text-muted">Loading…</p>;
    if (!data?.length || !groups) return <p className="text-muted">No players yet.</p>;

    return (
        <div className="space-y-4">
            <div className="relative group">
                <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-[#FF4200] transition-colors pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                </svg>
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search players…"
                    className="w-full pl-11 pr-10 py-3 bg-surface border-2 border-line rounded-2xl text-sm text-ink placeholder-muted shadow-sm focus:outline-none focus:border-[#FF4200] transition-colors"
                />
                {search && (
                    <button
                        onClick={() => setSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full bg-line hover:bg-gray-300 text-muted transition-colors text-xs"
                    >
                        ✕
                    </button>
                )}
            </div>
            {isPoints && <RankingPointsInfo />}
            <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1 bg-surface border border-line rounded-2xl p-1 w-fit shadow-sm">
                {(["ALL", "MALE", "FEMALE"] as const).map(g => (
                    <button
                        key={g}
                        onClick={() => setGenderFilter(g)}
                        className={`px-4 py-1.5 md:px-5 md:py-2 rounded-xl text-sm md:text-base font-bold transition-all ${
                            genderFilter === g ? "bg-[#FF4200] text-white shadow-sm" : "text-muted hover:text-ink"
                        }`}
                    >
                        {g === "ALL" ? "All" : g === "MALE" ? "♂ Male" : "♀ Female"}
                    </button>
                ))}
            </div>
            <ListOrderToggle order={order} onChange={setOrder} scoreLabel={scoreLabel} />
            </div>

            {groups.length === 0 && <p className="text-muted">No players found.</p>}

            <div className={order === "COEFFICIENT" ? "order-coef" : "order-score"}>
                <PlayerGroups groups={groups} isPoints={isPoints} unit={unit} />
            </div>
            <div className="text-xs text-muted"><ProvisionalNote /></div>
        </div>
    );
}

function Medal({ rank }: { rank: number }) {
    const i = rank - 1;
    return (
        <span className={`text-sm font-bold w-6 text-center shrink-0 ${
            i === 0 ? "text-amber-500" : i === 1 ? "text-gray-400" : i === 2 ? "text-orange-400" : "text-line"
        }`}>
            {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : rank}
        </span>
    );
}

// The players, level by level. It doesn't depend on the order at all: each row carries its
// position and ranks for both, and the class around it picks which ones show.
const PlayerGroups = memo(function PlayerGroups({ groups, isPoints, unit }: {
    groups: PlayerGroup[];
    isPoints: boolean;
    unit: string;
}) {
    const { scoreOf } = orderTools("SCORE", isPoints);
    const navigate = useNavigate();
    // Rows are plain links (hundreds of router <Link>s are slow); one handler turns an
    // ordinary click on any of them into an in-app navigation.
    const onClick = (e: React.MouseEvent) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = (e.target as HTMLElement).closest("a");
        const href = a?.getAttribute("href");
        if (!href?.startsWith("/player/")) return;
        e.preventDefault();
        navigate(href);
    };
    return (
        <div onClick={onClick} className="space-y-4">
            {groups.map(({ division, rows }) => {
                const colors = DIVISION_COLORS[division];
                return (
                    <div key={division} className="bg-surface rounded-2xl border border-line overflow-hidden shadow-sm">
                        <Link
                            to={`/division/${division}`}
                            className={`flex items-center justify-between px-4 py-3 ${colors.bg} border-b ${colors.border} hover:opacity-80 transition-opacity`}
                        >
                            <div className="flex items-center gap-2">
                                <span className={`font-bold text-sm ${colors.text}`}>{divisionLabel(division)}</span>
                            </div>
                            <span className="text-xs font-medium text-muted">{rows.length} players</span>
                        </Link>

                        <div className="ordered-rows flex flex-col">
                            {rows.map(({ player, pos, div, overall }) => (
                                <a
                                    key={player.id}
                                    href={`/player/${player.id}`}
                                    style={{ "--pos-score": pos.score, "--pos-coef": pos.coef } as React.CSSProperties}
                                    className="flex items-center gap-3 px-4 py-3 border-b border-canvas hover:bg-canvas [content-visibility:auto] [contain-intrinsic-size:auto_60px]"
                                >
                                    <span className="by-score contents"><Medal rank={div.score} /></span>
                                    <span className="by-coef contents"><Medal rank={div.coef} /></span>

                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${colors.bg} ${colors.text}`}>
                                        {initials(player.name)}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="font-semibold text-ink text-sm truncate">{player.name}</span>
                                            <RecommendedLevel division={player.division} recommended={player.recommendedDivision} />
                                        </div>
                                        <span className="text-xs text-muted">
                                            Overall #<span className="by-score">{overall.score}</span><span className="by-coef">{overall.coef}</span>
                                        </span>
                                    </div>

                                    {/* The number the list is ordered by comes first and stands out (index.css). */}
                                    <div className="flex items-center gap-3 shrink-0">
                                        {player.level.coefficient !== null && (
                                            <div className="coef-value text-right" title={`Level coefficient${player.level.provisional ? " (provisional — still settling)" : ""}`}>
                                                <span className="text-sm font-bold tabular-nums">{formatCoefficient(player.level.coefficient)}{player.level.provisional && "*"}</span>
                                                <span className="text-xs text-muted ml-1">lvl</span>
                                            </div>
                                        )}
                                        <div className="score-value text-right">
                                            <span className="text-sm font-bold">{scoreOf(player)}</span>
                                            <span className="text-xs text-muted ml-1">{unit}</span>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
});

function TournamentsTab() {
    const { data, isPending } = trpc.tournament.list.useQuery();
    const [divisionFilter, setDivisionFilter] = useState<number | "ALL">("ALL");
    const [typeFilter, setTypeFilter] = useState<TournamentType | "ALL">("ALL");

    const filtered = (data ?? [])
        .filter(t => divisionFilter === "ALL" || t.division === divisionFilter)
        .filter(t => typeFilter === "ALL" || t.type === typeFilter);

    const activeDivisions = [...new Set((data ?? []).map(t => t.division))].sort((a, b) => a - b);

    return (
        <div className="space-y-4">
            <div className="bg-surface border border-line rounded-2xl p-4 space-y-3 shadow-sm">
                <div className="flex flex-col gap-2">
                    <span className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-muted">Level</span>
                    <div className="flex flex-wrap gap-1.5">
                        <FilterChip active={divisionFilter === "ALL"} onClick={() => setDivisionFilter("ALL")}>All</FilterChip>
                        {activeDivisions.map(d => (
                            <FilterChip key={d} active={divisionFilter === d} onClick={() => setDivisionFilter(d)}>
                                {divisionLabel(d)}
                            </FilterChip>
                        ))}
                    </div>
                </div>

                <div className="border-t border-canvas" />

                <div className="flex flex-col gap-2">
                    <span className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-muted">Type</span>
                    <div className="flex flex-wrap gap-1.5">
                        {(["ALL", "AMERICANO", "CHALLENGER", "TEAM_AMERICANO", "MASTERS"] as const).map(type => (
                            <FilterChip key={type} active={typeFilter === type} onClick={() => setTypeFilter(type)}>
                                {type === "ALL" ? "All" : TOURNAMENT_TYPE_LABELS[type]}
                            </FilterChip>
                        ))}
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                {isPending && <p className="text-muted">Loading…</p>}
                {!isPending && filtered.length === 0 && <p className="text-muted">No tournaments found.</p>}
                {filtered.map(t => (
                    <TournamentCard key={t.id} tournament={t} aside={<StatusBadge status={t.status} />} />
                ))}
            </div>
        </div>
    );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            onClick={onClick}
            className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                active ? "bg-[#FF4200] text-white shadow-sm" : "bg-canvas text-muted hover:text-ink"
            }`}
        >
            {children}
        </button>
    );
}

export function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        UPCOMING: "bg-sky-50 text-sky-600",
        IN_PROGRESS: "bg-[#FF4200]/10 text-[#FF4200]",
        COMPLETED: "bg-emerald-50 text-emerald-600",
    };
    const labels: Record<string, string> = {
        UPCOMING: "Upcoming",
        IN_PROGRESS: "Live",
        COMPLETED: "Completed",
    };
    return (
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${styles[status] ?? "bg-canvas text-muted"}`}>
            {labels[status] ?? status}
        </span>
    );
}
