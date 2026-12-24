// Test di concorrenza: N prenotazioni simultanee da 1 posto sullo stesso laboratorio.
// Uso (con il server avviato e il seed appena eseguito):
//   node concorrenza.mjs            -> laboratorio 5 (20 posti), 25 richieste
//   node concorrenza.mjs 5 25       -> laboratorio e numero di richieste a scelta

const BASE = `http://localhost:3001/api`
const LAB = Number(process.argv[2] ?? 5)
const N = Number(process.argv[3] ?? 25)

async function json(res) { try {return await res.json();} catch {return null}}

// 1 crea N utenti di prova, ognuno con la propria sessione (cookie connect.sid)
const stamp = Date.now()
const cookies = [];
for (let i = 0; i < N; i++) {
    const res = await fetch(`${BASE}/auth/registrazione`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({nome: "Test", cognome: `"Utente${i}`, email:`test${stamp}_${i}@example.com`, password: "prova123"})
    })
    if(res.status !== 201) {
        console.error(`Registrazione ${i} fallita (${res.status})`, await json(res))
        process.exit(1)
    }
    cookies.push(res.headers.get("set-cookie").split(";")[0])
}

const prima = await json(await fetch(`${BASE}/laboratori/${LAB}`))
console.log(`Laboratorio ${LAB} prima del test:`, prima);

// 2. Lancia le N prenotazioni nello stesso istante
const t0 = performance.now();
const esiti = await Promise.all(cookies.map(async (cookie) => {
    const inizio = performance.now()
    const res = await fetch(`${BASE}/prenotazioni`, {
        method: "POST",
        headers: {"Content-Type": "application/json", Cookie: cookie},
        body: JSON.stringify({laboratorio_id: LAB, partecipanti: 1})
    })
    await json(res)
    return {status: res.status, ms: performance.now() - inizio}
}))

const totale = performance.now() - t0

//3 riepilogo
const conta = {}
for (const e of esiti) conta[e.status] = (conta[e.status] ?? 0) + 1
const tempi = esiti.map(e => e.ms).sort((a, b) => a - b)
const media = tempi.reduce((a, b) => a + b, 0) / tempi.length
const dopo = await json(await fetch(`${BASE}/laboratori/${LAB}`))

console.log('\nRisposte per codice di stato:', conta)
console.log(`Tempo totale: ${totale.toFixed(0)} ms`)
console.log(`Tempo di risposta: medio ${media.toFixed(0)} ms, minimo ${tempi[0].toFixed(0)} ms, massimo ${tempi.at(-1).toFixed(0)} ms`)
console.log(`Laboratorio ${LAB} dopo il test:`, dopo)