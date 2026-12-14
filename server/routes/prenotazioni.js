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