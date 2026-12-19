import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';


export default function Registrati() {
    const { registrazione } = useAuth();
    const navigate = useNavigate();

    // Un solo stato per tutti i campi del form
    const [campi, setCampi] = useState({ nome: '', cognome: '', email: '', password: '' });
    const [errore, setErrore] = useState('');

    // Aggiorna il campo che è cambiato, lasciando invariati gli altri
    function cambia(evento) {
        setCampi({ ...campi, [evento.target.name]: evento.target.value });
    }
    async function invia(evento) {
        evento.preventDefault();
        try {
            await registrazione(campi);
            navigate('/laboratori');
        } catch (e) {
            setErrore(e.message);
        }
    }
    return (
        <section className="contenitore pagina stretta">
            <h1>Crea un account</h1>
            <form className="pannello" onSubmit={invia}>
                <label htmlFor="nome">Nome</label>
                <input id="nome" name="nome" value={campi.nome} onChange={cambia} required />
                <label htmlFor="cognome">Cognome</label>
                <input id="cognome" name="cognome" value={campi.cognome} onChange={cambia} required/>
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={campi.email} onChange={cambia} required />
                <label htmlFor="password">Password (almeno 8 caratteri)</label>
                <input id="password" name="password" type="password" value={campi.password} onChange={cambia} required />
                {errore && <p className="errore">{errore}</p>}
                <button className="btn btn-primario">Registrati</button>
            </form>
        </section>
    );
}