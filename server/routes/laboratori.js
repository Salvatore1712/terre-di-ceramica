// *** ROTTE PER I LABORATORI
//import moduli, middlew e db
const express = require("express")
const db = require("../db/database")
const { richiediAdmin } = require("../middleware/auth")
const upload = require("../middleware/upload")
const fs = require("fs")

const router = express.Router()

// SQL laboratorio con posti già preotati e quelli liberi
const SELECT_LABORATORI = 
    `SELECT laboratori.*, 
    COALESCE(SUM(prenotazioni.partecipanti), 0) AS posti_prenotati, 
    laboratori.posti_totali - COALESCE(SUM(prenotazioni.partecipanti), 0) 
    AS posti_liberi 
    FROM laboratori 
    LEFT JOIN prenotazioni ON prenotazioni.laboratorio_id = laboratori.id 
    AND prenotazioni.stato = 'confermata'`;

// GET /api/laboratori: solo quelli futuri ordinati per data
router.get("/", async (req, res) => {
    const [laboratori] = await db.execute(SELECT_LABORATORI + `WHERE laboratori.data_ora > NOW()
        GROUP BY laboratori.id
        ORDER BY laboratori.data_ora`
    )
    res.json(laboratori)

})


// GET /api/laboratori/:id. ricerca per id laboratorio
router.get("/:id", async (req, res) => {
    const [righe] = await db.execute(SELECT_LABORATORI + `
        WHERE laboratori.id = ? GROUP BY laboratori.id`, [req.params.id])
    //se nessun laboratorio con id trovato
    if(righe.length === 0) {
        return res.status(404).json({errore: "Labotratorio non trovato"})
    }
    res.json(righe[0])
})

// POST /api/laboratori (solo amministratore) - inserimento laboratorio
router.post("/", richiediAdmin, upload.single("immagine"), async (req, res) => {
    const {titolo, descrizione, data_ora, durata_minuti, posti_totali, prezzo} = req.body
    const immagine = req.file ? "/immagini/" + req.file.filename : null //immagine caricata

    //controllo se dati mancanti
    if(!titolo || !durata_minuti || !data_ora || !posti_totali) {
        if (req.file) await fs.promises.unlink(req.file.path) 
        return res.status(400).json({errore: "Titolo, data, durata e posti obbligatori"})
    }
    // se i posti totali sono minori di uno
    if(posti_totali < 1) {
        if (req.file) await fs.promises.unlink(req.file.path) 
        return res.status(400).json({errore: "I posti devono essere almeno 1"})
    }
    const [risultato] = await db.execute(
        `INSERT INTO laboratori (titolo, descrizione, data_ora, durata_minuti, posti_totali, prezzo, immagine) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [titolo, descrizione || null, data_ora.replace("T", " "), durata_minuti, posti_totali, prezzo || 0, immagine || null]
    )
    res.status(201).json({id:risultato.insertId})
})

//export rotte
module.exports = router