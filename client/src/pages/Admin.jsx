import { useEffect, useState } from "react";
import { api } from "../api";
import { formatoData } from "../formato";

const OPERA_VUOTA = {titolo: "", autore_id: "", tecnica: "", anno: "", descrizione: ""}
const LAB_VUOTO = {titolo: "", descrizione: "", data_ora: "", durata_minuti: 90, posti_totali: 10, prezzo: 0}

export default function Admin () {
    const [dashboard, setDashboard] = useState(null)
    const [prenotazioni, setPrenotazioni] = useState([])
    const [autori, setAutori] = useState([])
    const [opera, setOpera] = useState(OPERA_VUOTA)
    const [lab, setLab] = useState(LAB_VUOTO)
    const [messaggio, setMessaggio] = useState("")
    const [errore, setErrore] = useState("")

    function carica() {
        api("/dashboard").then(setDashboard)
        api("/prenotazioni").then(setPrenotazioni)
        api("/autori").then(setAutori)
    }

    useEffect(carica, [])

    //una sola funzione per inviare i form
    async function salva(evento, url, dati, svuota) {
        evento.preventDefault()
        const form = evento.currentTarget
        setErrore("")
        setMessaggio("")
        
        //costruisce il corpo multipart: campi testo + eventuale file immagine
        const corpo = new FormData()
        for(const [chiave, valore] of Object.entries(dati)) {
            corpo.append(chiave, valore)
        }
        const file = form.elements.immagine.files[0]
        if(file) corpo.append("immagine", file)

        try {
            await api(url, "POST", corpo)
            setMessaggio("Salvato")
            svuota()
            form.elements.immagine.value = "" //svuota il campo file
            carica()
        } catch (e) {
            setErrore(e.message)
        }
    }

    if(!dashboard) return <p className="contenitore pagina">Caricamento...</p>
    const tot = dashboard.totali

    return (
        <section className="contenitore pagina">
            <h1>Area amministrativa</h1>

            {/* 1. Indicatori dati */}
            <div className="kpi">
                <div><strong>{tot.riempimento}%</strong>Riempimento posti</div>
                <div><strong>{tot.prenotazioni}%</strong>Prenotazioni</div>
                <div><strong>{tot.partecipanti}%</strong>Partecipanti</div>
                <div><strong>{tot.voto_medio ?? "-"}%</strong>Voto medio</div>
                <div><strong>{tot.opere}%</strong>Opere</div>
            </div>

            <h2>Riempimento per laboratorio</h2>
            {dashboard.laboratori.map((lab) => {
                const percentuale = Math.round((lab.posti_prenotati / lab.posti_totali) * 100)
                return (
                    <div key={lab.id} className="barra-riga">
                        <span>{lab.titolo} ({formatoData(lab.data_ora)})</span>
                        <div className="barra"><div style={{width: percentuale + "%"}}/></div>
                        <span>{percentuale}%</span>
                    </div>
                )
            })}

            {messaggio && <p className="successo">{messaggio}</p>}
            {errore && <p className="errore">{errore}</p>}

            {/* Form per nuove opere e laboratori*/}
            <div className="due-colonne">
                <form className="pannello" onSubmit={(e) => salva(e, "/opere", opera, ()=> setOpera(OPERA_VUOTA))}>
                    <h2>Nuova opera</h2>
                    <label>Titolo 
                        <input value={opera.titolo} onChange={(e) => setOpera({...opera, titolo: e.target.value})} required /></label>
                    <label>Autore 
                        <select value={opera.autore_id} onChange={(e) => setOpera({...opera, autore_id: e.target.value})} required>
                            <option value="">Scegli..</option>
                            {autori.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                        </select>
                    </label>
                    <label>Tecnica
                        <input value={opera.tecnica} onChange={(e) => setOpera({...opera, tecnica: e.target.value})} required />
                    </label>
                    <label>Anno
                        <input type="number" value={opera.anno} onChange={(e) => setOpera({...opera, anno: e.target.value})} />
                    </label>
                    <label>Descrizione 
                        <textarea value={opera.descrizione} onChange={(e) => setOpera({...opera, descrizione: e.target.value})} />
                    </label>
                    {/* immagine */}
                    <label>Immagine 
                        <input type="file" name="immagine" accept="image/jpeg,image/png,image/webp" />
                    </label>
                    <button className="btn btn-primario">Salva opera</button>
                </form>

                <form className="pannello" onSubmit={(e) => salva(e, "/laboratori", lab, ()=>setLab(LAB_VUOTO))}>
                    <h2>Nuovo laboratorio</h2>
                    <label>Titolo 
                        <input value={lab.titolo} onChange={(e) => setLab({...lab, titolo: e.target.value})} required />
                    </label>
                    <label>Descrizione 
                        <textarea value={lab.descrizione} onChange={(e) => setLab({...lab, descrizione: e.target.value})} />
                    </label>
                    <label>Data e ora 
                        <input type="datetime-local" value={lab.data_ora} onChange={(e) => setLab({...lab, data_ora: e.target.value})} required />
                    </label>
                    <label>Durata (minuti) 
                        <input type="number" value={lab.durata_minuti} onChange={(e) => setLab({...lab, durata_minuti: Number(e.target.value)})} />
                    </label>
                    <label>Posti 
                        <input type="number" value={lab.posti_totali} onChange={(e) => setLab({...lab, posti_totali: Number(e.target.value)})} />
                    </label>
                    <label>Prezzo (€) 
                        <input type="number" value={lab.prezzo} onChange={(e) => setLab({...lab, prezzo: Number(e.target.value)})} />
                    </label>
                    {/* immagine */}
                    <label>Immagine 
                        <input type="file" name="immagine" accept="image/jpeg,image/png,image/webp" />
                    </label>
                    <button className="btn btn-primario">Salva laboratorio</button>
                </form>
            </div>

            {/* Tutte le prenotazioni */}
            <h2>Prenotazioni</h2>
            <div className="tabella scorrevole">
                <table className="tabella">
                    <thead>
                        <tr><th>Laboratorio</th><th>Data</th><th>Cliente</th><th>Persone</th><th>Stato</th></tr>
                    </thead>
                    <tbody>
                        {prenotazioni.map((p) => (
                            <tr key={p.id}>
                                <td>{p.titolo}</td>
                                <td>{formatoData(p.data_ora)}</td>
                                <td>{p.nome} {p.cognome}</td>
                                <td>{p.partecipanti}</td>
                                <td>{p.stato}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
        </section>
    )
}