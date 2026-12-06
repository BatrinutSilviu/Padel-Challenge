// Every date and time in the app is shown the Romanian way, with 24-hour times
// ("dum., 6 dec.", "6 dec. 2026", "14:05"), even though the words around it are English.
export const LOCALE = "ro-RO";

// A time of day in the viewer's time zone: "07:05", "19:30".
export function timeLabel(d: Date): string {
    return d.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" });
}

// A date split for a calendar-style badge: "dum" / "6" / "dec" (the trailing dots of
// Romanian short names dropped, as each part stands alone). Pass timeZone "UTC" for
// dates stored as midnight UTC (tournaments).
export function dateBadgeParts(d: Date, timeZone?: string) {
    const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(LOCALE, { ...o, timeZone }).replace(/\.$/, "");
    return { dow: part({ weekday: "short" }), day: part({ day: "numeric" }), month: part({ month: "short" }) };
}
