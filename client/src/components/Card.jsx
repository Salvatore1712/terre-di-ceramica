// COMPONENTE per Card
import { Link } from "react-router-dom";
import { IconaCalendario } from "./Icone";

// Immagine con segnaposto (placeholder image)
function Immagine({src, alt}) {
    if(!src) return <div className="card-image segnaposto">Immagine non disponibile</div>
    return <img className="card-immagine" src={src} alt={alt} />
}

export function OperaCard({opera}) {
    return (
        <Link to={`/opere/${opera.id}`} className="card">
            <Immagine src={opera.immagine} alt={opera.titolo} />
            <div className="card-corpo">
                <h3>{opera.titolo}</h3>
                <p>Autore: {opera.autore}</p>
            </div>
        </Link>
    )
}

export function LaboratorioCard({laboratorio}) {
    return (
        <div className="card">
            <Immagine src={laboratorio.immagine} alt={laboratorio.titolo} />
            <div className="card-corpo card-riga">
                <div>
                    <h3>{laboratorio.titolo}</h3>
                    <p>{laboratorio.descrizione}</p>
                </div>
                <Link to={`/laboratori/${laboratorio.id}`} className="btn btn-primario">
                    <IconaCalendario /> Prenota
                </Link>
            </div>
        </div>
    )
}

