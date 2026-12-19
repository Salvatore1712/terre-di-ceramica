// Componente Home page
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { OperaCard, LaboratorioCard } from "../components/Card";
import { IconaCalendario, IconaInfo, IconaLibro } from "../components/Icone";

export default function Home() {
    const [opere, setOpere] = useState([])
    const [laboratori, setLaboratori] = useState([])

    //Richiesta dati al server al primo caricamento
    useEffect(() => {
        api(`/opere?evidenza=1`).then(setOpere)
        api(`/laboratori`).then(setLaboratori)
    }, [])

    return (
        <>
            <section className="hero">
                <div className="hero-immagine" />
                <div className="contenitore hero-testo">
                    <h1>Scopri il nostro catalogo digitale e prenota i laboratori didattici</h1>
                    <div className="hero-bottoni">
                        <Link to="/opere" className="btn btn-primario btn-grande">
                            <IconaLibro>Sfoglia il catalogo</IconaLibro>
                        </Link>
                        <Link to="/laboratori" className="btn btn-primario btn-grande">
                            <IconaCalendario>Prenota un laboratorio</IconaCalendario>
                        </Link>
                    </div>
                </div>
            </section>

            <div className="conetenitore">
                <div className="progetto">
                    <IconaInfo />
                    <strong>Il progetto</strong>
                    <p>Gestisce le principali aree: Opere Autori, Laboratori, Prenotazioni, Utenti, Feedback</p>
                </div>

                <div className="home-griglia">
                    <section>
                        <h2>Opere in evidenza</h2>
                        <div className="griglia-due">
                            {opere.map((opera) => (<OperaCard key={opera.div} opera={opera} />))}
                        </div>
                    </section>

                    <section>
                        <h2>Laboratori didattici</h2>
                        {laboratori.length > 0 && <LaboratorioCard laboratorio={laboratori[0]} />}
                    </section>
                </div>
            </div>
        </>
    )
}