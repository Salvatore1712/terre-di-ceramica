//import di express
const express = require("express")
const session = require("express-session")
const db = require("./db/database")
const path = require("path")


//*** IL SERVER di Terre-di-Ceramica
const app = express()
const PORT = 3001

app.use(express.json()) //express.json per la lettura del corpo delle richieste



app.use( 
    session({
        secret: process.env.SESSION_SECRET, //firma il coockie
        resave: false, //nn modifica la sessione
        saveUninitialized: false, // no sessioni vuote
        cookie: {httpOnly:true, maxAge: 1000*60*60*2} // solo 2 ore
}))

//Middw per raggiungere le immagini con PATH
app.use("/immagini", express.static(path.join(__dirname, "public", "immagini")))


// Middleware di logger richieste
app.use("/", (req, res, next)=> {
    console.log(`${new Date().toLocaleTimeString()} / ${req.method}${req.originalUrl}`)
    next()
})

app.get("/health", (req, res) => {
    res.json({stato: "ok"})
})


// *** ROUTER PER LE ROTTE su OPERE, AUTH E AUTORI
app.use("/api/auth", require("./routes/auth"))
app.use("/api/autori", require("./routes/autori"))
app.use("/api/opere", require("./routes/opere"))
app.use("/api/laboratori", require("./routes/laboratori"))
app.use("/api/prenotazioni", require("./routes/prenotazioni"))
app.use("/api/feedback", require("./routes/feedback"))
app.use("/api/dashboard", require("./routes/dashboard"))

// *** Middleware per errori imprevisti
// Nessuna rotta ha risposto
app.use((req, res) => {
    res.status(404).json({errore: "Risorsa non trovata"})
})
// *** Middleware per errore server
app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({errore:"Errore interno del server"})
})


//Accende il server e lo mette in ascolto sulla porta 3001
app.listen(PORT, ()=> {
    console.log(`Server in ascolto sulla porta ${PORT}`)
})