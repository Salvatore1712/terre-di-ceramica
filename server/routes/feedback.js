const express = require("express")
const db = require ("../db/database")
const {richiediLogin} = require("../middleware/auth")

const router = express.Router()

//POST /api/feedback: voto da 1 a 5 su laboratorio già svolto
router.post("/", richiediLogin, async (req, res) => {
    const {prenotazione_id, voto, commento} = req.body

    //controllo se numero nel voto
    if(!Number.isInteger(voto) || voto < 1 || voto > 5) {
        return res.status(400).json({errore: "Il voto deve essere un numero da 1 a 5"})
    }

    //la prenotazione deve essere dell'utente, confermata e conclusa
    const [riga] = await db.execute(
        `SELECT prenotazioni.*, laboratori.data_ora < NOW() AS concluso 
        FROM prenotazioni JOIN laboratori ON laboratori.id = prenotazioni.laboratorio_id 
        WHERE prenotazioni.id = ? AND prenotazioni.utente_id = ?`,
        [prenotazione_id ?? 0, req.session.utente.id]
    )
    const prenotazione = riga[0]
    if(!prenotazione || prenotazione.stato !== "confermata") {
        return res.status(404).json({errore: "Prenotazione non trovata"})
    }
    if(!prenotazione.concluso) {
        return res.status(409).json({errore: "Potrai lasciare il feedback a laboratorio concluso"})
    }
    const [giaInviati] = await db.execute(`SELECT id FROM feedback WHERE prenotazione_id = ?`, [prenotazione_id])
    if(giaInviati.length > 0){
        return res.status(409).json({errore: "Hai già lasciato un feedback"})
    }

    await db.execute(`INSERT INTO feedback (prenotazione_id, voto, commento) VALUES (?, ?, ?)`, [prenotazione_id, voto, commento ?? null])
    res.status(201).json({messaggio: "Grazie per il tuo feedback!"})
})

//export rotte
module.exports = router