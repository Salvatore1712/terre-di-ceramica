// **** REGISTRAZIONE, LOGIN, LOGOUT
//import moduli
const express = require("express")
const bcrypt = require("bcrypt") //crypt
const db = require("../db/database") //database

const router = express.Router()

// registrazione
router.post("/registrazione", async (req, res) => {
    const {nome, cognome, email, password} = req.body

    // controllo dei dati
    if(!nome || !cognome || !email || !password) {
        return res.status(400).json({errore: "Compila tutti i campi"})
    }
    if(password.length < 8) {
        return res.status(400).json({errore: "La password deve contenere almeno 8 caratteri"})
    }

    //email deve essere unica
    const [emailEsistenti] = await db.execute(`SELECT id FROM utenti WHERE email = ?`, [email])
    if(emailEsistenti.length > 0) {
        return res.status(409).json({errore: "Email già registrata"})
    }

    //salvo l'hash della password
    const hash = await bcrypt.hash(password, 10)
    const [risultato] = await db.execute(`INSERT INTO utenti (nome, cognome, email, password_hash) VALUES (?, ?, ?, ?)`, [nome, cognome, email, hash])

    //4 login automatico
    req.session.utente = {id: risultato.insertId, nome, ruolo: "utente"}
    res.status(201).json(req.session.utente)
})

//POST /api/auth/login
router.post("/login", async (req, res)=> {
    const {email, password} = req.body
    const [righeUtenti] = await db.execute(`SELECT * FROM utenti WHERE email = ?`, [email ?? null])
    const utente = righeUtenti[0]

    //messaggio per email o password sbagliate senza dati in chiaro
    if(!utente || !(await bcrypt.compare(password ?? "", utente.password_hash))) {
        return res.status(401).json({errore: "Email o password con corrette"})
    }

    req.session.utente = {id:utente.id, nome: utente.nome, ruolo: utente.ruolo}
    res.json(req.session.utente)
})

// POST /api/auth/logout
router.post("/logout", (req, res) => {
    req.session.destroy(()=> {
        res.clearCookie("connect.sid")
        res.json({messaggio: "Logout effettuato"})
    })
})

// GET /api/me
router.get("/me", (req, res) => {
    res.json(req.session.utente || null)
})

// export modulo router auth
module.exports = router;