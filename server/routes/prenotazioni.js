// *** ROTTE PRENOTAZIONI
//import moduli, middl e database

const express = require("express")
const db = require("../db/database")
const { richiediAdmin, richiediLogin } = require("../middleware/auth")

const router = express.Router()

// POST /api/prenotazioni: preota un laboratorio
router.post("/", richiediLogin, async (req, res) => {
    //ottengo i dati del laboratorio
    const laboratorioId = Number(req.body.laboratorio_id)
    const partecipanti = Number(req.body.partecipanti)

    //controllo i dati ID e partecipanti: se id non esiste, se partecipanti non è un numero o partecipanti < 1
    if(!laboratorioId || !Number.isInteger(partecipanti) || partecipanti < 1) {
        return res.status(400).json({errore: " Indica il laboratorio o almeno un partecipante"})
    }

    //UNa transazione ha bisogno di UNA SOLA connessione presa dal pool
    const conn = await db.getConnection()

    try {
        await conn.beginTransaction()

        // FOR UPDATE blocca la riga del labo fino alla fine della transazione:
        // un'altra prenotazione sulla stesso laboratorio aspetta il suo turno
        const [labs] = await conn.execute(
            `SELECT *, data_ora < NOW() AS passato FROM laboratori WHERE id = ? FOR UPDATE`, [laboratorioId]
        )
        const labo = labs[0]
        if(!labo) {
            await conn.rollback() // <-- annulla la transazione se id non esistente
            return res.status(404).json({errore: "Laboratorio non trovato"})
        }
        if(labo.passato) {
            await conn.rollback() // <-- annulla la transazione se data è passat
            return res.status(409).json({errore: "Laboratorio già svolto"})
        }

        const [somme] = await conn.execute(
            `SELECT COALESCE(SUM(partecipanti), 0) AS prenotati FROM prenotazioni WHERE laboratorio_id = ? AND stato = 'confermata'`, [laboratorioId]
        )
        const postiLiberi = labo.posti_totali - somme[0].prenotati
        
        if(partecipanti > postiLiberi) {
            await conn.rollback() //<-- annulla se i partecipanti superano i posti liberi
            return res.status(409).json({errore: `Posti liberi insufficienti: liberi ${postiLiberi} posti`})
        }

        const [risultato] = await conn.execute (`INSERT INTO prenotazioni (utente_id, laboratorio_id, partecipanti) VALUES (?, ?, ?)`,
            [req.session.utente.id, laboratorioId, partecipanti]
        )

        // ** CONFERMA PRENOTAZIONE DEFINITIVA **
        await conn.commit()
        res.status(201).json({id: risultato.insertId, laboratorio_id: laboratorioId, partecipanti})
    }
    catch (err) {
        await conn.rollback()
        throw err
    } finally {
        conn.release()
    }
})

// GET /api/prenotazioni/mie: prenotazioni dell'utente loggato
router.get("/mie", richiediLogin,  async (req, res) => {
    const [prenotazioni] = await db.execute(
        `SELECT prenotazioni.*, laboratori.titolo, laboratori.data_ora, feedback.voto, laboratori.data_ora < NOW() AS concluso 
        FROM prenotazioni JOIN laboratori ON laboratori.id = prenotazioni.laboratorio_id 
        LEFT JOIN feedback ON feedback.prenotazione_id = prenotazioni.id 
        WHERE prenotazioni.utente_id = ? 
        ORDER BY laboratori.data_ora DESC`,
        [req.session.utente.id]
    )
    res.json(prenotazioni)
})

// PATCH /api/prenotazioni/:id/annulla: l'utente annulla una sua prenotazione futura
router.patch("/:id/annulla", richiediLogin, async(req, res) => {
    const [righe] = await db.execute(
        `SELECT prenotazioni.*, laboratori.data_ora < NOW() AS concluso 
        FROM prenotazioni JOIN laboratori ON laboratori.id = prenotazioni.laboratorio_id 
        WHERE prenotazioni.id = ? AND prenotazioni.utente_id = ?`,
        [req.params.id, req.session.utente.id]
    )
    const prenotazione = righe[0]
    //controllo se non esiste prenotazione
    if(!prenotazione) {
        return res.status(404).json({errore: "Prenotazione non trovata"})
    }
    //controllo se prenotazione già annullata
    if(prenotazione.stato === "annullata") {
        return res.status(409).json({errore: "La prenotazione è già annullata"})
    }
    // controllo se prenotazione da annullare è conclusa
    if(prenotazione.concluso) {
        return res.status(409).json({errore: "Il laboratorio si è già concluso"})
    }

    //annulla prenotazione
    await db.execute(`UPDATE prenotazioni SET stato = 'annullata' WHERE id = ?`, [req.params.id])
    res.json({messaggio: "Prenotazione annullata"})
})

// GET /api/prenotazioni: tutte le prenotazioni (solo amministratore)
router.get("/", richiediAdmin, async (req, res) => {
    const [prenotazioni] = await db.execute( `SELECT prenotazioni.*, laboratori.titolo, laboratori.data_ora, 
        utenti.nome, utenti.cognome, utenti.email 
        FROM prenotazioni 
        JOIN laboratori ON laboratori.id = prenotazioni.laboratorio_id 
        JOIN utenti ON utenti.id = prenotazioni.utente_id 
        ORDER BY laboratori.data_ora DESC`
    )
    res.json(prenotazioni)
})

//export rotte
module.exports = router;