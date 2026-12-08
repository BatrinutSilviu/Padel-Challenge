import { Link } from "react-router-dom";
import { SINGLE_GROUP_PLACES, STAGE_INFO, mastersPartnerMap, mastersProgress } from "../../lib/masters";
import { GroupSection } from "../challenger/ChallengerView";
import { TeamFinalStandings } from "../TeamFinalStandings";
import { MastersBracket } from "./MastersBracket";
import type { TournamentData } from "../../lib/tournaments";

export function MastersView({ tournament }: { tournament: TournamentData }) {
    const progress = mastersProgress(tournament);
    const { groupCount } = progress.format;
    const { hasKnockout } = progress;
    const tvLink = (
        <Link
            to={`/tournament/${tournament.id}/live`}
            target="_blank"
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#333366] text-white hover:bg-[#FF4200] transition-colors"
        >
            📺 TV mode
        </Link>
    );

    return (
        <div className="space-y-6">
            {tournament.status === "COMPLETED" && (
                <TeamFinalStandings participants={tournament.participants} partnerOf={mastersPartnerMap(tournament.rounds)} />
            )}

            {hasKnockout && (
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-muted">Bracket</h2>
                        {tvLink}
                    </div>
                    <MastersBracket stages={progress.stages} thirdPlace={progress.thirdPlace} courtOf={progress.courtOf} />
                </section>
            )}

            <section>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-muted">{hasKnockout ? "Group Stage" : "Group"}</h2>
                    {!hasKnockout && tvLink}
                </div>
                <p className="text-xs text-muted mb-3">
                    {hasKnockout
                        ? `The top 2 of each group go through to the ${STAGE_INFO[progress.stages[0].key].title.toLowerCase()}.`
                        : `Everyone plays everyone. ${SINGLE_GROUP_PLACES}.`}
                </p>
                <div className={`grid grid-cols-1 gap-4 ${groupCount > 1 ? "lg:grid-cols-2" : ""}`}>
                    {progress.groups.map(g => (
                        <GroupSection key={g} title={groupCount === 1 ? "Group" : `Group ${g}`} rounds={progress.groupRounds[g]} courtOf={progress.courtOf} />
                    ))}
                </div>
            </section>
        </div>
    );
}
