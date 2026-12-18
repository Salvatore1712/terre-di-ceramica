// PIccole funzioni per date e prezzo in italiano
export function formatoData(testo) {
    //2026-12-10 10:00 -> gio 10 dicembre, 10:00
    return new Date(testo.replace(" ", "T")).toLocaleString("it-IT", {
        weekday: "short",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit"
    })
}

export function formatoPrezzo(euro) {
    return euro === 0 ? "Gratuito" : `${euro.toFixed(2).replace(".", ",")} €`
}