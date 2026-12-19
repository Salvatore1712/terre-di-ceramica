// Header componente
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {useAuth} from "../AuthContext.jsx"


export default function Header() {
    const {utente, logout} = useAuth()
    const [menuAperto, setMenuAperto] = useState(false)
    const navigate = useNavigate()

    async function esci() {
        await logout()
        navigate("/")
    }

    //componente montato
    return (
        <header className="header">
            <div className="contenitore header-riga">
                <Link to="/" className="logo">
                    <img src="/logo.jpg" alt="Fondazione Terre di Ceramica" className="logo-img" />
                    <span className="logo-testo">
                        <strong>Fondazione Terre di Ceramica</strong>
                        <small>Piccolo museo e laboratorio Grottagliese</small>
                    </span>
                </Link>
                {/* Pulsante visibile solo su mobile*/}
                <button className="hamburger" onClick={()=> setMenuAperto(!menuAperto)} aria-label="Menu">☰</button>

                {/* Cliccando una voce il menu si richiude*/}
                <nav className={menuAperto ? "nav aperto" : "nav"} onClick={() => setMenuAperto(false)}>
                    <NavLink to="/" end>Home</NavLink>
                    <NavLink to="/opere" end>Opere</NavLink>
                    <NavLink to="/autori" end>Autori</NavLink>
                    <NavLink to="/laboratori" end>Laboratori</NavLink>
                    <NavLink to="/prenotazioni" end>Prenotazioni</NavLink>
                    {utente?.ruolo === "admin" && <NavLink to="/admin">Admin</NavLink>}
                    {utente ? (
                        <button className="btn btn-secondario btn-piccolo" onClick={esci}>Esci ({utente.nome})</button>
                    ) : (
                        <Link to="/accedi" className="btn btn-secondario btn-piccolo">Accedi</Link>
                    )}
                </nav>
            </div>
        </header>
    )
}