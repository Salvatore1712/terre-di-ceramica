// *** ROTTE PER AUTORI
//import moduli, middleware e db
const express = require("express")
const db = require("../db/database")
const { richiediAdmin} = require("../middleware/auth")

const router = express.Router()

// GET /api/autori: elenco con il numero di opere ciascuno
router.get("/", async (req, res) => {
    const [autori] = await db.execute(
        `SELECT autori.*, COUNT(opere.id) AS numero_opere FROM 
        autori LEFT JOIN opere ON opere.autore_id = autori.id 
        GROUP BY autori.id 
        ORDER BY autori.nome`
    )
    res.json(autori)
})

// GET /api/autori/:id: autore tramite id con le sue opere
router.get("/:id", async (req, res) => {
    const [righe] = await db.execute(`SELECT * FROM autori WHERE id = ?`, [req.params.id])
    const autore = righe[0]
    if(!autore) {
        return res.status(404).json({errore: "Autore non trovato"})
    }
    const [opere] = await db.execute(`SELECT * FROM opere WHERE autore_id = ?`, [req.params.id])
    autore.opere = opere
    res.json(autore)
})


// POST /api/oautori (solo amministratore)
router.post("/", richiediAdmin, async (req, res) => {
    const {nome, biografia} = req.body
    if(!nome) {
        return res.status(400).json({errore: "Nome autore obbligatorio"})
    }
    const [risultato] = await db.execute(`INSERT INTO autori (nome, biografia) VALUES (?, ?)`, [nome, biografia || null])
    res.status(201).json({id:risultato.insertId, nome, biografia})
})

//export rotte
module.exports = router;