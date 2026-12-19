import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';


// Mostra la pagina solo a chi ha fatto il login (e, se richiesto, solo all'admin).
// Attenzione: è solo una comodità per l'interfaccia, la vera protezione è nel server.
export default function RottaProtetta({ children, soloAdmin = false }) {
    const { utente, caricato } = useAuth();
    
    if (!caricato) return <p className="contenitore pagina">Caricamento…</p>;
    if (!utente) return <Navigate to="/accedi" />;
    if (soloAdmin && utente.ruolo !== 'admin') {
        return <p className="contenitore pagina">Area riservata agli amministratori.</p>;
    }
    return children;
}