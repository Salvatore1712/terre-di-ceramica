import { useEffect, useState } from "react";
import { api } from "../api";

export default function Autori() {
    const [autori, setAutori] = useState([])

    useEffect(() => {
        api("/autori").then(setAutori)
    }, [])

    return (
        <section className="contenitore pagina">
            <h1>Autori e botteghe</h1>
            <div className="griglia">
                {autori.map((autore) => (
                    <div key={autore.id} className="card card-corpo">
                        <h3>{autore.nome}</h3>
                        <p>{autore.biografia}</p>
                        <p className="nota">{autore.numero_opere} opere in catalogo</p>
                    </div>
                ))}
            </div>
        </section>
    )
}