import { useEffect, useState } from "react";
import { api } from "../api";
import { formatoData } from "../formato";

export default function Prenotazioni() {
    const [prenotazioni, setPrenotazioni] = useState([])
    const [messaggio, setMessaggio] = useState("")
    const [errore, setErrore] = useState("")

    function carica() {
        api("/prenotazioni/mie").then(setPrenotazioni)
    }

    useEffect(carica, [])

    async function annulla(id) {
        if(!window.confirm("Vuoi davvero annullare la prenotazione?")) return
        try {
            await api(`/prenotazioni/${id}/annulla`, `PATCH`)
            setMessaggio("Prenotazione annullata")
            carica()
        } catch (e) {
            setErrore(e.message)
        }
    }

    async function vota(id, voto) {
        try {
            await api(`/feedback`, `POST`, {prenotazione_id: id, voto})
            setMessaggio("Grazie per il tuo feedback!")
            carica()
        } catch (e) {
            setErrore(e.message)
        }
    }

    return (
        <section className="contenitore pagina">
            <h1>Le mie prenotazioni</h1>
            {messaggio && <p className="seccesso">{messaggio}</p>}
            {errore && <p className="errore">{errore}</p>}
            {prenotazioni.map((p) => (
                <li key={p.id} className={p.stato === "annullata" ? "pannello annullata" : "pannello"}>
                    <div>
                        <strong>{p.titolo}</strong>
                        <p>
                            {formatoData(p.data_ora)} • {p.partecipanti} partecipanti • {p.stato}
                        </p>
                    </div>
                    {/* Laboratorio futuro e confermato: si può annullare */}
                    {!p.concluso && p.stato === "confermata" && (
                        <button className="btn btn-secondario btn-piccolo" onClick={()=> annulla(p.id)}>Annulla</button>
                    )}

                    {/* Laboratorio concluso senza voto: mostro 5 stelle da cliccare*/}
                    {p.concluso === 1 && p.stato === "confermata" && !p.voto && (
                        <div className="stelle">
                            {[1, 2, 3, 4, 5].map((n) => (
                                <button key={n} onClick={() => vota(p.id, n)} aria-label={`${n} stelle`}>★</button>
                            ))}
                        </div>
                    )}
                    {p.voto && <span className="voto">{"★".repeat(p.voto)}</span>}
                </li>
            ))}
        </section>
    )
}