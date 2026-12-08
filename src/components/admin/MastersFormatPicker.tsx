import type { ReactNode } from "react";
import {
    GROUP_MATCH_FORMATS,
    GROUP_MATCH_FORMAT_LABELS,
    MASTERS_GROUP_COUNTS,
    MASTERS_TEAMS_PER_GROUP,
    RECOMMENDED_MASTERS_FORMAT,
    isRecommendedMastersFormat,
    mastersAfterGroupsSummary,
    mastersTeamCount,
    type MastersFormat,
} from "../../lib/masters";

// Number of groups × teams per group for a Masters tournament, with a one-tap reset
// to the recommended 4 groups of 4, and how group matches are played.
export function MastersFormatPicker({
    value,
    onChange,
    disabled,
}: {
    value: MastersFormat;
    onChange: (format: MastersFormat) => void;
    disabled?: boolean;
}) {
    const teams = mastersTeamCount(value);
    const groupMatches = value.groupCount * (value.teamsPerGroup * (value.teamsPerGroup - 1)) / 2;
    const recommended = isRecommendedMastersFormat(value);

    return (
        <div className="space-y-3">
            <Row label="Groups">
                {MASTERS_GROUP_COUNTS.map(n => (
                    <Choice key={n} selected={value.groupCount === n} disabled={disabled} onClick={() => onChange({ ...value, groupCount: n })}>
                        {n}
                    </Choice>
                ))}
            </Row>
            <Row label="Teams per group">
                {MASTERS_TEAMS_PER_GROUP.map(n => (
                    <Choice key={n} selected={value.teamsPerGroup === n} disabled={disabled} onClick={() => onChange({ ...value, teamsPerGroup: n })}>
                        {n}
                    </Choice>
                ))}
            </Row>
            <Row label="Group matches">
                {GROUP_MATCH_FORMATS.map(f => (
                    <Choice key={f} wide selected={value.groupMatchFormat === f} disabled={disabled} onClick={() => onChange({ ...value, groupMatchFormat: f })}>
                        {GROUP_MATCH_FORMAT_LABELS[f]}
                    </Choice>
                ))}
            </Row>
            <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-gray-500">
                    {teams} teams · {teams * 2} players · {groupMatches} group matches · {value.teamsPerGroup - 1} per team ·
                    {" "}{mastersAfterGroupsSummary(value.groupCount)}
                </span>
                {recommended ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-semibold">Recommended</span>
                ) : (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onChange({ ...RECOMMENDED_MASTERS_FORMAT, groupMatchFormat: value.groupMatchFormat })}
                        className="px-2 py-0.5 rounded-full border border-emerald-300 text-emerald-600 font-semibold hover:bg-emerald-50 disabled:opacity-50"
                    >
                        Use recommended: 4 groups of 4
                    </button>
                )}
            </div>
        </div>
    );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-600 w-32 shrink-0">{label}</span>
            <div className="flex flex-wrap gap-2">{children}</div>
        </div>
    );
}

function Choice({ selected, disabled, wide, onClick, children }: { selected: boolean; disabled?: boolean; wide?: boolean; onClick: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={`${wide ? "px-3" : "w-10"} py-1.5 rounded-lg text-sm font-medium border transition-colors disabled:opacity-50 ${
                selected ? "bg-[#FF4200] text-white border-[#FF4200]" : "border-gray-300 text-gray-600 hover:border-[#FF4200]"
            }`}
        >
            {children}
        </button>
    );
}
