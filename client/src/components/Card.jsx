// COMPONENTE per Card
import { Link } from "react-router-dom";
import { IconaCalendario } from "./Icone";
import { formatoData } from "../formato";

// Immagine con segnaposto (placeholder image)
function Immagine({src, alt}) {
    if(!src) return <div className="card-immagine segnaposto">Immagine non disponibile</div>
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
    const completo = laboratorio.posti_liberi <= 0
    return (
        <div className="card">
            <Immagine src={laboratorio.immagine} alt={laboratorio.titolo} />
            <div className="card-corpo">
                    <h3>{laboratorio.titolo}</h3>
                    <p>{laboratorio.descrizione}</p>
            </div>
            <div className="card-piede">
                <span className="nota">
                    {formatoData(laboratorio.data_ora)}{!completo && ` • ${laboratorio.posti_liberi} posti liberi`}
                </span>
                {completo
                    ? <span className="etichetta-completo">Completo</span>
                    : <Link to={`/laboratori/${laboratorio.id}`} className="btn btn-primario">
                        <IconaCalendario /> Prenota
                    </Link>
                }
            </div>
        </div>
    )
}

