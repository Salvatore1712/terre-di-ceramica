import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';


export default function Accedi() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errore, setErrore] = useState('');

    async function invia(evento) {
        evento.preventDefault();
        try {
            const utente = await login(email, password);
            navigate(utente.ruolo === 'admin' ? '/admin' : '/prenotazioni');
        } catch (e) {
            setErrore(e.message);
        }
    }
    return (
        <section className="contenitore pagina stretta">
            <h1>Accedi</h1>
            <form className="pannello" onSubmit={invia}>
                <label htmlFor="email">Email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <label htmlFor="password">Password</label>
                <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                {errore && <p className="errore">{errore}</p>}
                <button className="btn btn-primario">Accedi</button>
                <p>Non hai un account? <Link to="/registrati">Registrati</Link></p>
            </form>
        </section>
    );
}