import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { formatoData, formatoPrezzo } from '../formato.js';


export default function LaboratorioDettaglio() {
    const { id } = useParams();
    const { utente } = useAuth();
    const [lab, setLab] = useState(null);
    const [partecipanti, setPartecipanti] = useState(1);
    const [messaggio, setMessaggio] = useState('');
    const [errore, setErrore] = useState('');


    // Funzione separata perché la richiamo anche dopo una prenotazione
    function caricaLaboratorio() {
        api('/laboratori/' + id).then(setLab).catch((e) => setErrore(e.message));
    }


    useEffect(caricaLaboratorio, [id]);
    async function prenota(evento) {
        evento.preventDefault(); // evita che il form ricarichi la pagina
        setErrore('');
        setMessaggio('');
        try {
            await api('/prenotazioni', 'POST', { laboratorio_id: lab.id, partecipanti:
            Number(partecipanti) });
            setMessaggio('Prenotazione confermata!');
            caricaLaboratorio(); // aggiorno i posti liberi
        } catch (e) {
            setErrore(e.message);
        }
    }


    if (!lab) return <p className="contenitore pagina">{errore || 'Caricamento…'}</p>;

    return (
        <section className="contenitore pagina scheda">
            {lab.immagine && <img src={lab.immagine} alt={lab.titolo} />}
            <div>
                <Link to="/laboratori">← Tutti i laboratori</Link>
                <h1>{lab.titolo}</h1>
                <p>{lab.descrizione}</p>
                <p><strong>Quando:</strong> {formatoData(lab.data_ora)}</p>
                <p><strong>Durata:</strong> {lab.durata_minuti} minuti · <strong>Costo:</strong>
                {formatoPrezzo(lab.prezzo)}</p>
                <p><strong>Posti liberi:</strong> {lab.posti_liberi} su {lab.posti_totali}</p>
                {messaggio && <p className="successo">{messaggio}</p>}
                {errore && <p className="errore">{errore}</p>}
                {utente ? (
                    <form className="pannello" onSubmit={prenota}>
                        <label htmlFor="partecipanti">Numero di partecipanti</label>
                        <input
                            id="partecipanti"
                            type="number"
                            min="1"
                            value={partecipanti}
                            onChange={(e) => setPartecipanti(e.target.value)}
                        />
                        <button className="btn btn-primario">Conferma prenotazione</button>
                    </form>
                ) : (
                    <p className="pannello">Per prenotare devi <Link to="/accedi">accedere</Link>.</p>
                )}
            </div>
        </section>
    );
}