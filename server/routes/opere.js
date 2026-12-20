// *** ROTTE PER /api/opere

//import moduli, db e middleware
const express = require("express")
const db = require("../db/database")
const {richiediAdmin} = require("../middleware/auth")
const upload = require("../middleware/upload")
const fs = require("fs")

const router = express.Router()

// Parte comune delle query: opera con il nome dell'autore
const SELECT_OPERE = `SELECT opere.*, autori.nome AS autore FROM opere JOIN autori ON autori.id = opere.autore_id`;

//funzione che legge una sola opera
async function trovaOpera(id) {
    const [righe] = await db.execute(SELECT_OPERE + ' WHERE opere.id = ?', [id])
    return righe[0]
}

//ROTTE
// GET /api/opere?cerca=pumo&evidenza=1
router.get("/", async (req, res) => {
    const {cerca, evidenza} = req.query
    let sql = SELECT_OPERE + " WHERE 1 = 1"
    const parametri = []

    if(cerca){
        sql += " AND (opere.titolo LIKE ? OR autori.nome LIKE ?)";
        parametri.push(`%${cerca}%`, `%${cerca}%`)
    }
    if(evidenza === "1") {
        sql += " AND opere.in_evidenza = TRUE"
    }
    sql += " ORDER BY opere.titolo"

    const [opere] = await db.execute(sql, parametri)
    res.json(opere)
})

// GET /api/opere/:id
router.get("/:id", async (req, res) => {
    const opera = await trovaOpera(req.params.id)
    if(!opera) {
        return res.status(404).json({errore: "opera non trovata"})
    }
    res.json(opera)
})

// controllo comune in creazione e modifica opera
async function validaOpera(dati) {
    if(!dati.titolo || !dati.autore_id || !dati.tecnica) {
        return "Titolo autore e tecnica sono obbligatori"
    }
    const [autori] = await db.execute("SELECT id FROM autori WHERE id = ?", [dati.autore_id])
    if(autori.length === 0){
        return "Autore inesistente"
    }
    return null
}

function valoriOpera(dati) {
    return [
        dati.titolo,
        dati.autore_id,
        dati.anno || null,
        dati.tecnica,
        dati.descrizione || null,
        dati.immagine || null,
        Boolean(dati.in_evidenza)
    ]
}

// POST /api/opere (solo amministratore)
router.post("/", richiediAdmin, upload.single("immagine"), async (req, res) => {
    if(req.file){
        req.body.immagine = "/immagini/" + req.file.filename
    }
    const errore = await validaOpera(req.body) // true se errore
    if(errore) {
        if(req.file) await fs.promises.unlink(req.file.path)
        return res.status(400).json({errore})   
    }
    const [risultato] = await db.execute(
        `INSERT INTO opere (titolo, autore_id, anno, tecnica, descrizione, immagine, in_evidenza) VALUES (?, ?, ?, ?, ?, ?, ?)`, valoriOpera(req.body)
    )
    res.status(201).json(await trovaOpera(risultato.insertId))
})

//PUT /api/opere/:id (solo amministratore)
router.put("/:id", richiediAdmin, async (req, res) => {
    const errore = await validaOpera(req.body) // true se errore
    if(errore) {
        return res.status(400).json({errore})
    }
    const [risultato] = await db.execute(
        `UPDATE opere SET titolo = ?, autore_id = ?, anno = ?, tecnica = ?,
        descrizione= ?, immagine = ?, in_evidenza = ? WHERE id = ?`, [...valoriOpera(req.body), req.params.id]
    )
    if (risultato.affectedRows === 0) {
        return res.status(404).json({errore: "Opera non trovata"})
    }
    res.json (await trovaOpera(req.params.id))
})

// DELETE /api/opere/:id (solo amminitsratore)
router.delete("/:id", richiediAdmin, async (req, res) => {
    const [risultato] = await db.execute(`DELETE FROM opere WHERE id = ?`, [req.params.id])
    if(risultato.affectedRows === 0) {
        return res.status(404).json({errore: "Opera non trovata"})
    }
    res.status(204).end()
})

//export rotte
module.exports = router