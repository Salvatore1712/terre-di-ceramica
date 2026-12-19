import { useEffect, useState } from "react";
import { api } from "../api";
import {OperaCard} from "../components/Card"

export default function Opere() {
    const [opere, setOpere] = useState([])
    const [cerca, setCerca] = useState("")
    const [errore, setErrore] = useState("")

    //ogni volta che cambia il testo cercato riparte ricerca

useEffect(() => {
    api(`/operr?cerca=` + encodeURIComponent(cerca))
        .then(setOpere)
        .catch((e) => setErrore(e.message))
    }, [cerca])

    return (
        <section className="contenitore pagina">
            <h1>Catalogo delle opere</h1>
            <input
                className="campo-ricerca"
                type="search"
                placeholder="Cerca per titolo o autore"
                value={cerca}
                onChange={(e) => setCerca(e.target.value)}
            />
            {errore && <p className="errore">{errore}</p>}
            <p>{opere.length} opere trovate</p>
            <div className="griglia">
                {opere.map((op) => (
                    <OperaCard key={op.id} opera={op} />
                ))}
            </div>
        </section>
    )
}