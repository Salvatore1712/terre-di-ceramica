import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import RottaProtetta from './components/RottaProtetta.jsx';
import Home from './pages/Home.jsx';
import Opere from './pages/Opere.jsx';
import OperaDettaglio from './pages/OperaDettaglio.jsx';
import Autori from './pages/Autori.jsx';
import Laboratori from './pages/Laboratori.jsx';
import LaboratorioDettaglio from './pages/LaboratorioDettaglio.jsx';
import Accedi from './pages/Accedi.jsx';
import Registrati from './pages/Registrati.jsx';
import Prenotazioni from './pages/Prenotazioni.jsx';
import Admin from './pages/Admin.jsx';


export default function App() {
return (
    <>
        <Header />
        <main>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/opere" element={<Opere />} />
                <Route path="/opere/:id" element={<OperaDettaglio />} />
                <Route path="/autori" element={<Autori />} />
                <Route path="/laboratori" element={<Laboratori />} />
                <Route path="/laboratori/:id" element={<LaboratorioDettaglio />} />
                <Route path="/accedi" element={<Accedi />} />
                <Route path="/registrati" element={<Registrati />} />
                <Route path="/prenotazioni" element={<RottaProtetta><Prenotazioni />
                </RottaProtetta>} />
                <Route path="/admin" element={<RottaProtetta soloAdmin><Admin /></RottaProtetta>}
                />
                <Route path="*" element={<p className="contenitore pagina">Pagina non trovata.
                </p>} />
            </Routes>
        </main>
        <Footer />
    </>
    );
}