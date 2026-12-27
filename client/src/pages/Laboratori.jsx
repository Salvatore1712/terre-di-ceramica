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
                    <div key={lab.id} className='griglia-voce'>
                        <LaboratorioCard laboratorio={lab} />
                    </div>
                ))}
            </div>
        </section>
    );
}