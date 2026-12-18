//Piccole icone SVG
const base = {with: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke:
    "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true
}

export function IconaLibro() {
    return (
        <svg {...base}>
            <path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5ZM12 6.5v13"/>
        </svg>
    )
}

export function IconaCalendario() {
    return (
        <svg {...base}>
            <rect x="3.5" y="5" width="17" height="15" rx="2"></rect>
            <path d="M3.5 9.5h17M8 3v4M16 3v4"/>
        </svg>
    )
}

export function IconaInfo(){
    return (
        <svg {...base} width={30} height={30}>
            <circle cx="12" cy="12" r="9.5"/>
            <path d="M12 11v6M12 7.5h.01"></path>
        </svg>
    )
}

export function Marchio({colore = "#b85a2b"}) {
    return (
        <svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="34" r="27" fill="none" stroke={colore} strokeWidth="2.5" />
            <path d="M25 6h14v4.5c0 2.2-1.6 3.2-2.2 5.4 7 2.4 12.2 9 12.2 17.6 0 10-7.6 17.5-17 17.5s-17-7.5-17-17.5c0-8.6 5.2-15.2 12.2-17.6-.6-2.2-2.2-3.2-2.2-5.4V6Z" fill={colore} />
        </svg>
    )
}