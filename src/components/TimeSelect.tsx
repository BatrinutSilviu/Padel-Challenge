// A 24-hour time picker: an hour (00–23) and a minute dropdown, so the time reads the same on
// every phone (a native time box shows AM/PM on English-language phones). value is "HH:MM",
// or "" for no time. A current value off the minute step is kept as an option.

const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));

export function TimeSelect({ value, onChange, step = 5, required, allowEmpty, disabled, label = "Time", className = "" }: {
    value: string;
    onChange: (value: string) => void;
    step?: number; // minutes between the minute options
    required?: boolean;
    allowEmpty?: boolean; // offer "—" in the hour dropdown, which clears the time
    disabled?: boolean;
    label?: string; // for screen readers: "<label> hour" / "<label> minute"
    className?: string; // the field styles, applied to each dropdown
}) {
    const [hour = "", minute = ""] = value ? value.split(":") : [];
    const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => String(i * step).padStart(2, "0"));
    if (minute && !minutes.includes(minute)) {
        minutes.push(minute);
        minutes.sort();
    }
    // The "—" option when no time is set; only selectable when the time may be left empty.
    const empty = (allowEmpty || !value) && <option value="" disabled={!allowEmpty}>—</option>;

    return (
        <div className="flex items-center gap-1.5 min-w-0">
            <select
                value={hour}
                onChange={e => onChange(e.target.value ? `${e.target.value}:${minute || "00"}` : "")}
                required={required}
                disabled={disabled}
                aria-label={`${label} hour`}
                className={`${className} min-w-0 flex-1`}
            >
                {empty}
                {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            <span className="text-muted font-semibold" aria-hidden>:</span>
            <select
                value={minute}
                onChange={e => onChange(`${hour}:${e.target.value}`)}
                required={required}
                disabled={disabled || !hour}
                aria-label={`${label} minute`}
                className={`${className} min-w-0 flex-1`}
            >
                {!value && <option value="">—</option>}
                {minutes.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
        </div>
    );
}
