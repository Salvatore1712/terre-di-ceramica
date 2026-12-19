// COMPONENTE FOOTER

import { Marchio } from "./Icone";

export default function Footer() {
    return (
        <footer className="footer">
            <div className="contenitore footer-riga">
                <div className="logo">
                    <Marchio colore="#fff"/>
                    <span className="logo-testo">
                        <strong>Fondazione Terre di Ceramica</strong>
                        <small>Piccolo museo e laboratorio Grottagliese</small>
                    </span>
                </div>
                <span>Via delle Ceramiche, 1200 - 74023 Grottaglie (TA)</span>
                <a href="#">info@terrediceramica.it</a>
            </div>
        </footer>
    )
}