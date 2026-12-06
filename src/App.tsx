import { PrivacyPage } from "./components/PrivacyPage";
import { DeclarationPage, TermsPage } from "./components/LegalPages";
import { Routes, Route, Navigate } from "react-router-dom";
import { HomePage } from "./components/HomePage";
import { DivisionPage } from "./components/DivisionPage";
import { TournamentPage } from "./components/TournamentPage";
import { PlayerPage } from "./components/PlayerPage";
import { AdminPage } from "./components/admin/AdminPage";
import { AdminScoreEntry } from "./components/admin/scoreEntry/AdminScoreEntry";
import { LoginPage } from "./components/auth/LoginPage";
import { SignupPage } from "./components/auth/SignupPage";
import { ConfirmEmailPage } from "./components/auth/ConfirmEmailPage";
import { ForgotPasswordPage } from "./components/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./components/auth/ResetPasswordPage";
import { ChooseProfilePage } from "./components/auth/AccountStatus";
import { RequireAuth } from "./components/auth/RequireAuth";
import { LatestLiveBoard, MastersLiveBoard } from "./components/masters/MastersLiveBoard";
import { LeaguesPage } from "./components/league/LeaguesPage";
import { LeaguePage } from "./components/league/LeaguePage";
import { LeagueMatchPage } from "./components/league/LeagueMatchPage";
import { ProfilePage } from "./components/ProfilePage";
import { MePage } from "./components/MePage";
import { NotificationsPage } from "./components/notifications/NotificationsPage";
import { AdminLeaguePage } from "./components/admin/league/AdminLeaguePage";

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/division/:id" element={<DivisionPage />} />
            <Route path="/tournament/:id" element={<TournamentPage />} />
            <Route path="/tournament/:id/live" element={<MastersLiveBoard />} />
            <Route path="/live" element={<LatestLiveBoard />} />
            <Route path="/player/:id" element={<PlayerPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/declaration" element={<DeclarationPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/confirm-email" element={<ConfirmEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/tournament/:id" element={<AdminScoreEntry />} />
            <Route path="/admin/league/:id" element={<AdminLeaguePage />} />
            <Route path="/league" element={<LeaguesPage />} />
            <Route path="/league/:id" element={<LeaguePage />} />
            <Route path="/league/match/:id" element={<LeagueMatchPage />} />
            <Route path="/league/availability" element={<RequireAuth><ProfilePage /></RequireAuth>} />
            <Route path="/me" element={<RequireAuth><MePage /></RequireAuth>} />
            <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
            {/* The old address of the availability page. */}
            <Route path="/profile" element={<Navigate to="/league/availability" replace />} />
            <Route path="/account/profile" element={<RequireAuth requirePlayer={false}><ChooseProfilePage /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
