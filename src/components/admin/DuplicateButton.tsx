import { Link } from "react-router-dom";
import { isRetiredTournament } from "../../lib/tournaments";
import { CopyIcon } from "../ui/icons";

// Opens New Tournament filled in with this tournament's setup (see NewTournamentTab).
export function DuplicateButton({ tournament }: { tournament: { id: string; type: string; division: number } }) {
    if (isRetiredTournament(tournament)) return null;
    return (
        <Link
            to={`/admin?tab=new-tournament&from=${tournament.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium border border-gray-300 text-gray-600 px-3 py-2 rounded-lg hover:border-[#FF4200] hover:text-[#FF4200] transition-colors whitespace-nowrap"
        >
            <CopyIcon className="w-3.5 h-3.5" />
            Duplicate
        </Link>
    );
}
