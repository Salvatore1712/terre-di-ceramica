
//import moduli, middlew e db
const express = require("express")
const db = require("../db/database")
const { richiediAdmin } = require("../middleware/auth")

const router = express.Router()

// GET /api/dashboard: indicatori per l'amministratore
router.get("/", richiediAdmin, async(req, res) => {
    //Numeri totali in una sola query
    const [righeTotali] = await db.execute(
        ` SELECT 
        (SELECT COUNT(*) FROM opere) AS opere,
        (SELECT COUNT(*) FROM prenotazioni WHERE stato = "confermata") AS prenotazioni,
        (SELECT COALESCE(SUM(partecipanti), 0) FROM prenotazioni WHERE stato = "confermata") AS partecipanti,
        (SELECT ROUND(AVG(voto), 1) FROM feedback) AS voto_medio`
    )
    const totali = righeTotali[0]

    //riempimento e voto medio per ogni laboratorio
    const [laboratori] = await db.execute(
        `SELECT laboratori.id, laboratori.titolo, laboratori.data_ora, laboratori.posti_totali, 
        COALESCE(SUM(CASE WHEN prenotazioni.stato = "confermata" THEN prenotazioni.partecipanti END), 0) AS posti_prenotati, 
        (SELECT ROUND(AVG(feedback.voto), 1) FROM feedback JOIN prenotazioni p ON p.id = feedback.prenotazione_id 
        WHERE p.laboratorio_id = laboratori.id) AS voto_medio FROM laboratori LEFT JOIN prenotazioni ON prenotazioni.laboratorio_id = laboratori.id 
        GROUP BY laboratori.id 
        ORDER BY laboratori.data_ora`
    )

    // Tasso di riempimento calcolato in JS: posti prenotati e posti totali
    const postiTotali = laboratori.reduce((somma, l) => somma + l.posti_totali, 0)
    const postiPrenotati = laboratori.reduce((somma, l) => somma + l.posti_prenotati, 0)
    totali.riempimento = postiTotali ? Math.round((postiPrenotati / postiTotali)* 100) : 0

    res.json({totali, laboratori})
})

module.exports = router;