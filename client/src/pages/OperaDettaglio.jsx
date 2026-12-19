import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";

export default function OperaDettaglio() {
    const {id} = useParams() //id preso da /api/opere/:id
    const [opera, setOpera] = useState(null)
    const [errore, setErrore] = useState("")

    useEffect(() => {
        api("/opere/" + id)
            .then(setOpera)
            .catch((e) => setErrore(e.message))
    }, [id])

    if(errore) return <p className="contenitore pagina errore">{errore}</p>
    if(!opera) return <p className="contenitore pagina">Caricamento...</p>

    return (
        <section className="contenitore pagina scheda">
            {opera.immagine && <img src={opera.immagine} alt={opera.titolo} />}
            <div>
                <Link to="/opere">← Torna al catalogo</Link>
                <h1>{opera.titolo}</h1>
                <p><strong>Autore: </strong>{opera.autore}</p>
                <p><strong>Tecnica: </strong>{opera.tecnica}</p>
                {opera.anno && <p><strong>Anno: </strong>{opera.anno}</p>}
                <p>{opera.descrizione}</p>
            </div>
        </section>
    )
}