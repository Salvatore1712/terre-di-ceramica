// MIDDLEWARE PER UPLOAD DI IMMAGINI (multer)
const multer = require("multer")
const path = require("path")
const crypto = require("crypto")

//cartella già servita da express.static su /immagini
const CARTELLA = path.join(__dirname, "..", "public", "immagini")

//tipi MIME ammessi
const TIPI_AMMESSI = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
}

// dove e con quale nome salva il file
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, CARTELLA),
    filename: (req, file, cb) => {
        const nome = Date.now() + "-" + crypto.randomUUID() + TIPI_AMMESSI[file.mimetype]
        cb(null, nome)
    }
})

//accetta solo immagini
function filtroImmagini(req, file, cb) {
    if (TIPI_AMMESSI[file.mimetype]) {
        return cb(null, true)
    }
    const errore = new Error("Sono ammesse solo immagini JPG, PNG, WEBP")
    errore.status = 400
    cb(errore)
}

const upload = multer( {
    storage,
    fileFilter: filtroImmagini,
    limits: {fileSize: 2 * 1024 * 1024, files: 1} // max 2MB
})

module.exports = upload