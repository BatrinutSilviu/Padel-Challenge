import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { trpc } from "../../../../trpc";
import { isRetiredTournament, nextTournamentName } from "../../../../lib/tournaments";
import { CreateTournamentForm } from "./CreateTournamentForm";
import { ImportRankedinForm } from "./ImportRankedinForm";

type Props = { onCreated: () => void };

// A new tournament: set up here, copied from another one (?from=<its id>), or imported
// (finished, with its scores) from Rankedin.
export function NewTournamentTab({ onCreated }: Props) {
    const [searchParams] = useSearchParams();
    const from = searchParams.get("from");
    const [mode, setMode] = useState<"create" | "import">("create");
    if (from) return <CopyTournament key={from} id={from} onCreated={onCreated} />;
    if (mode === "import") return <ImportRankedinForm onImported={onCreated} onBack={() => setMode("create")} />;
    return <CreateTournamentForm onCreated={onCreated} onImport={() => setMode("import")} />;
}

function CopyTournament({ id, onCreated }: Props & { id: string }) {
    // The form starts from them once: read afresh now, and not again while it's being filled in.
    const once = { refetchOnMount: "always", refetchOnWindowFocus: false, refetchOnReconnect: false } as const;
    const source = trpc.tournament.getById.useQuery({ id }, once);
    const all = trpc.tournament.list.useQuery({ includeRetired: true }, once);
    if (!source.isFetchedAfterMount || !all.isFetchedAfterMount) return <p className="text-gray-500">Loading…</p>;

    const tournament = source.data;
    if (!tournament || isRetiredTournament(tournament)) {
        return (
            <div className="space-y-4">
                <p className="text-sm text-red-500">
                    {source.error && source.error.data?.code !== "NOT_FOUND"
                        ? `Couldn't load the tournament to duplicate: ${source.error.message}`
                        : "The tournament to duplicate doesn't exist any more. You can set up a new one here."}
                </p>
                <CreateTournamentForm onCreated={onCreated} />
            </div>
        );
    }
    return (
        <CreateTournamentForm
            onCreated={onCreated}
            copy={{ of: tournament, name: nextTournamentName(tournament.name, (all.data ?? []).map(t => t.name)) }}
        />
    );
}
