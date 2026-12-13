// *** MIDDLEWARE DI PROTEZIONE DELLE ROTTE

//passaggio solo per chi ha effettuato il login
function richiediLogin(req, res, next) {
    if(!req.session.utente) {
        return res.status(401).json({errore: "Devi effettuare il login"})
    }
    next() //se login procedi
}

// solo amministratore
function richiediAdmin(req, res, next) {
    if(!req.session.utente) {
        return res.status(401).json({errore: "Devi effettuare il login"})
    }
    if(req.session.utente.ruolo !== "admin") {
        return res.status(403).json({errore: "Operazione riservata solo agli amministratori"})
    }
    next()
}

module.exports = {richiediLogin, richiediAdmin}