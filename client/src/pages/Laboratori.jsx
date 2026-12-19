import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { LaboratorioCard } from '../components/Card.jsx';
import { formatoData } from '../formato.js';


export default function Laboratori() {
    const [laboratori, setLaboratori] = useState([]);
    useEffect(() => {
        api('/laboratori').then(setLaboratori);
    }, []);

    return (
        <section className="contenitore pagina">
            <h1>Laboratori didattici</h1>
            <p>Scegli un laboratorio e prenota il tuo posto con il maestro ceramista.</p>
            <div className="griglia">
                {laboratori.map((lab) => (
                    <div key={lab.id}>
                        <LaboratorioCard laboratorio={lab} />
                        <p className="nota">
                            {formatoData(lab.data_ora)} · {lab.posti_liberi > 0 ? `${lab.posti_liberi} posti liberi` : 'Completo'}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}