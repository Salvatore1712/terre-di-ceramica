//import di express
const express = require("express")
const { route } = require("./routes/opere")
const router = require("./routes/opere")

//*** IL SERVER di Terre-di-Ceramica
const app = express()
//express.json per la lettura del corpo delle richieste
app.use(express.json())

// Middleware di logger richieste
app.use("/", (req, res, next)=> {
    console.log(`${new Date().toLocaleTimeString()} / ${req.method}${req.originalUrl}`)
    next()
})

// *** ROUTER PER LE ROTTE su OPERE
app.use("/api/opere", require("./routes/opere"))

// *** DATI DI ESEMPIO
const opere = [
    {id:1, titolo:"Pumo tradizionale", tecnica:"Maiolica smaltata"},
    {id:2, titolo:"Testa di donna", tecnica:"Maiolica dipinta a mano"}
]


// GET tutte le opere
app.get("/api/opere", (req, res) => {
    res.json(opere)
})

// GET una sola opera per ID
app.get("/api/opere/:id", (req, res) => {
    const opera = opere.find( op => op.id === Number(req.params.id))
    if(!opera) {
        return res.status(404).json({errore: "Opera non trovata"})
    }
    res.json(opera)
})

// POST aggiunge una opera al catalogo
app.post("/api/opere", (req, res) => {
    const {titolo, tecnica} = req.body
    if(!titolo || !tecnica){
        return res.status(400).json({errore: "Titolo e tecnica obbligatori"})
    }
    const operaNuova = {id:opere.length + 1, titolo, tecnica}
    opere.push(operaNuova)
    res.status(201).json(operaNuova)
})

// *** Middleware per errori imprevisti
// Nessuna rotta ha risposto
app.use((req, res) => {
    res.status(400).json({errore: "Risorsa non trovata"})
})

// *** Middleware per errore server
app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({errore:"Errore interno del server"})
})

//Accende il server e lo mette in ascolto sulla porta 3001
app.listen(3001, ()=> {
    console.log(`Server in ascolto sulla porta 3001`)
})