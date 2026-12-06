import { Link } from "react-router-dom";
import { NavBar } from "./NavBar";
import { trpc } from "../trpc";

// The terms and the self-declaration ("declarație pe proprie răspundere", health included), in
// Romanian like the privacy policy. Players tick both every time they sign up (a tournament, an
// accepted partner invitation, an open match); the time is kept on the sign-up. The organiser's
// name is the one an admin sets for the privacy policy (site.privacy).

const IN_FORCE = "în vigoare din 6 decembrie 2026";
const h2 = "text-base font-bold text-ink mt-6 mb-2";
const link = "text-[#FF4200] font-semibold underline";

function useOrganiser(): string {
    const { data: privacy } = trpc.site.privacy.useQuery();
    return privacy?.controller || "organizatorii comunității Act!ve Padel";
}

function LegalPage({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-canvas">
            <NavBar />
            <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8 pb-24 sm:pb-8">
                <article className="bg-surface rounded-2xl border border-line p-5 sm:p-8 shadow-sm text-sm text-ink-2 leading-relaxed break-words">
                    <h1 className="text-2xl font-bold text-ink">{title}</h1>
                    <p className="text-xs text-muted mt-1">{subtitle} · {IN_FORCE}</p>
                    {children}
                    <p className="mt-6">
                        <Link to="/" className="text-[#FF4200] font-semibold">← Înapoi la pagina principală</Link>
                    </p>
                </article>
            </main>
        </div>
    );
}

export function TermsPage() {
    const organiser = useOrganiser();
    return (
        <LegalPage title="Termeni și condiții" subtitle="Terms & conditions">
            <p className="mt-4">
                Prin înscrierea la un turneu, la ligă sau la un meci deschis în aplicația Act!ve Padel accepți acești termeni și{" "}
                <Link to="/declaration" className={link}>Declarația pe proprie răspundere</Link>. Te rugăm să le citești înainte de a te înscrie.
            </p>

            <h2 className={h2}>1. Cine organizează</h2>
            <p>
                Turneele și liga sunt organizate de <b>{organiser}</b>. Organizatorii nu sunt antrenori, arbitri profesioniști sau
                personal medical. Meciurile deschise sunt stabilite între jucători: aplicația doar le anunță și ține lista celor care vin.
            </p>

            <h2 className={h2}>2. Înscrierea și plata</h2>
            <p>
                Te înscrii din aplicație. La turnee intri întâi pe lista de așteptare; locul tău e confirmat după ce organizatorul vede
                plata avansului sau a taxei în contul afișat pe pagina turneului. Dacă înscrii un partener sau aduci jucători la un meci
                deschis, te asiguri că aceștia cunosc și acceptă acești termeni și Declarația pe proprie răspundere.
            </p>

            <h2 className={h2}>3. Retragerea</h2>
            <p>
                Te poți retrage din aplicație cât timp turneul nu a început. Avansul plătit nu se returnează dacă te retragi. Meciurile
                deschise nu au taxă în aplicație: costul terenului îl stabiliți și îl împărțiți între voi.
            </p>

            <h2 className={h2}>4. Schimbarea sau anularea</h2>
            <p>
                Organizatorii pot schimba programul, formatul, terenul sau componența grupelor ori pot amâna sau anula un turneu atunci
                când e nevoie (număr prea mic de jucători, terenuri indisponibile, motive de siguranță). Schimbările sunt anunțate pe
                pagina turneului și în chatul lui.
            </p>

            <h2 className={h2}>5. Fair-play și comportament</h2>
            <p>
                Jucătorii respectă regulile jocului, regulile clubului și ale terenului, adversarii și deciziile organizatorilor.
                Organizatorii pot opri sau exclude din turneu un jucător care pune în pericol siguranța celorlalți, se află sub influența
                alcoolului sau a altor substanțe ori are un comportament nepotrivit.
            </p>

            <h2 className={h2}>6. Echipament și bunuri</h2>
            <p>
                Fiecare jucător își aduce echipamentul potrivit (rachetă, încălțăminte pentru padel, apă) și răspunde de el.
                Organizatorii nu răspund pentru pierderea sau deteriorarea bunurilor personale. Pagubele aduse terenului sau clubului
                din vina unui jucător sunt suportate de acesta.
            </p>

            <h2 className={h2}>7. Răspundere</h2>
            <p>
                Fiecare jucător participă pe propria răspundere, conform Declarației pe proprie răspundere pe care o bifează la fiecare
                înscriere, și își evaluează singur condiția fizică și starea de sănătate. În limitele permise de lege, organizatorii nu
                răspund pentru accidentări, îmbolnăviri, incidente, pierderi sau daune apărute înainte, în timpul sau după un turneu
                sau un meci, inclusiv cele cauzate de o problemă de sănătate a jucătorului ori de nerespectarea regulilor.
            </p>

            <h2 className={h2}>8. Rezultate, fotografii și date personale</h2>
            <p>
                Numele, rezultatele și clasamentele sunt publice pe site. La turnee se pot face fotografii și filmări, publicate pe
                paginile comunității; dacă nu vrei să apari într-una, spune-le organizatorilor și o scoatem. Cum folosim datele tale
                scrie în <Link to="/privacy" className={link}>Politica de confidențialitate</Link>.
            </p>

            <h2 className={h2}>9. Legea aplicabilă și modificări</h2>
            <p>
                Acești termeni sunt guvernați de legea română. Îi putem actualiza; versiunea în vigoare este cea de pe această pagină,
                iar la fiecare înscriere accepți versiunea de atunci.
            </p>
        </LegalPage>
    );
}

const DECLARATION: [string, string][] = [
    ["Starea de sănătate", "Sunt apt(ă) din punct de vedere fizic și medical pentru a juca padel și nu cunosc nicio afecțiune (de exemplu cardiacă, respiratorie, articulară, neurologică, o sarcină sau o accidentare recentă) care să-mi interzică efortul fizic sau pentru care sportul să nu-mi fie recomandat."],
    ["Dacă am o problemă de sănătate", "Dacă am o astfel de afecțiune sau nu sunt sigur(ă), am consultat un medic înainte de înscriere. Dacă aleg totuși să joc știind că am o problemă de sănătate care îmi interzice sportul sau pentru care sportul nu îmi este recomandat, o fac în întregime pe propria răspundere, iar organizatorii nu își asumă nicio răspundere pentru consecințe."],
    ["Informez organizatorii", "Le spun organizatorilor înainte de turneu despre orice contează pentru siguranța mea (alergii, medicamente pe care trebuie să le am la mine, o accidentare recentă) și am la mine medicamentele de care am nevoie. Dacă starea mea de sănătate se schimbă până la meci, nu joc sau îi anunț pe organizatori."],
    ["Riscurile", "Cunosc riscurile padelului (efort intens, căzături, loviri cu mingea, cu racheta sau de pereți, accidentări ale gleznei, genunchiului, umărului, cotului sau spatelui) și le accept."],
    ["Pregătirea și echipamentul", "Mă încălzesc înainte de joc, joc la nivelul meu și am echipamentul potrivit, inclusiv încălțăminte pentru padel."],
    ["Asigurare", "Îmi asum să am, dacă doresc, o asigurare medicală sau de accidente."],
    ["Regulile și organizatorii", "Respect regulile jocului, ale clubului și indicațiile organizatorilor și înțeleg că pot fi oprit(ă) din joc dacă pun în pericol siguranța mea sau a celorlalți."],
    ["Vârsta", "Am cel puțin 18 ani sau joc cu acordul și sub supravegherea părintelui ori a tutorelui legal."],
    ["Partenerii și jucătorii pe care îi aduc", "Când înscriu un partener sau aduc jucători la un meci deschis, le-am arătat această declarație și o acceptă și ei."],
    ["Informații adevărate", "Cele declarate sunt adevărate și răspund personal pentru orice consecință a unei declarații neadevărate."],
];

export function DeclarationPage() {
    const organiser = useOrganiser();
    return (
        <LegalPage title="Declarație pe proprie răspundere" subtitle="Self-declaration">
            <p className="mt-4">
                La fiecare înscriere la un turneu sau la un meci deschis Act!ve Padel, bifând căsuța din formular, declar pe proprie
                răspundere față de <b>{organiser}</b> că:
            </p>
            <ol className="mt-4 space-y-3">
                {DECLARATION.map(([title, text], i) => (
                    <li key={title} className="flex gap-3">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-[#FF4200]/10 text-[#FF4200] text-xs font-bold flex items-center justify-center">{i + 1}</span>
                        <div className="min-w-0">
                            <p className="font-bold text-ink">{title}</p>
                            <p>{text}</p>
                        </div>
                    </li>
                ))}
            </ol>
            <p className="mt-4 text-muted">Data și ora la care am bifat declarația se păstrează în aplicație, la fiecare înscriere.</p>
            <p className="mt-2">
                <Link to="/terms" className={link}>Citește Termenii și condițiile</Link>
            </p>
        </LegalPage>
    );
}

function Tick({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: React.ReactNode }) {
    return (
        <label className="flex items-start gap-2.5 py-1 text-sm text-ink-2 cursor-pointer">
            <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0 accent-[#FF4200]" />
            <span>{children}</span>
        </label>
    );
}

// The tick every sign-up needs. With `partner`, a second tick for a partner typed in by name (no
// account to tick it themselves): the player confirms they showed them the declaration.
export function DeclarationConsent({ checked, onChange, partner }: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    partner?: { name: string; checked: boolean; onChange: (checked: boolean) => void };
}) {
    return (
        <div className="space-y-1">
            <Tick checked={checked} onChange={onChange}>
                I have read and accept the <Link to="/terms" target="_blank" className={link}>terms & conditions</Link> and the{" "}
                <Link to="/declaration" target="_blank" className={link}>self-declaration</Link> (declarație pe proprie răspundere), including about my health.
            </Tick>
            {partner && (
                <Tick checked={partner.checked} onChange={partner.onChange}>
                    I have shown the self-declaration to <b>{partner.name}</b> and they accept it.
                </Tick>
            )}
        </div>
    );
}
