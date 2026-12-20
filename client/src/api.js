// FUnzione unica per parlare con le API del server
// Esempio: api("/opere")

export async function api(url, metodo ="GET", dati) {
    const opzioni = {method: metodo, headers: {}}
    if(dati instanceof FormData) {
        // multipart: Content-Type e boundary li imposta il browser
        opzioni.body = dati 
    } else if (dati){
        opzioni.headers["Content-Type"] = "application/json"
        opzioni.body = JSON.stringify(dati)
    }

    const risposta = await fetch("/api" + url, opzioni)

    //204 nessun contenuto
    if(risposta.status === 204) return null

    const corpo  = await risposta.json()
    if(!risposta.ok) {
        throw new Error(corpo.errore || "Errore imprevisto")
    }
    return corpo
}