// DATI DI ESEMPIO PER IL DATABASE DI TERRE DI CERAMICA
// USO: npm run seed

const bcrypt = require("bcrypt") //crittografia password
const db = require("./database") //pool

//date calcolate da oggi in modo tale che i laboratori sono sempre futuri
function traGiorni(giorni, ora) {
    const data = new Date()
    data.setDate(data.getDate() + giorni)
    const p = (n)=> String(n).padStart(2, "0")

    // esempio output 2026-12-31 18:00:00
    return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())} ${p(ora)}:00:00`
}
// console.log(traGiorni(20, 18))


// 1) Svuoto le tabelle e azzero i contatori 
async function seed() {
    const conn = await db.getConnection()
    await conn.query("SET FOREIGN_KEY_CHECKS = 0")
    for (const tabella of ["feedback", "prenotazioni", "laboratori", "opere", "autori", "utenti"]) {
        await conn.query(`TRUNCATE TABLE ${tabella}`)
    }
    await conn.query(`SET FOREIGN_KEY_CHECKS = 1`)

    // Popolamento delle tabelle con dati di esempio passati tramite array
    // 2) UTENTI: password come hash con bcrypt di node.js
    const sqlUtente = `INSERT INTO utenti (nome, cognome, email, password_hash, ruolo) VALUES (?, ?, ?, ?, ?)`
    await conn.execute(sqlUtente, ["Anna", "Lenti", "admin@ceramica.it", await bcrypt.hash("admin123", 10), "admin"])
    await conn.execute(sqlUtente, ["Mario", "Rossi", "mario@example.com", await bcrypt.hash("mario123", 10), "utente"])
    await conn.execute(sqlUtente, ["Giulia", "Bianchi", "giulia@example.com", await bcrypt.hash("giulia123", 10), "utente"])

    // 3) AUTORI
    const sqlAutori = `INSERT INTO autori (nome, biografia) VALUES (?, ?)`
    await conn.execute(sqlAutori, ["Ceramiche De Luca", "Ceramica a tradizione famigliare nota per i pumi di ceramica smaltata blu"])
    await conn.execute(sqlAutori, ["Bottega Saracino", "Laboratorio di teste decorative e maioliche dipinte a mano"])
    await conn.execute(sqlAutori, ["Bottega Ionica", "Terracotte di uso quotidiano: capase, brocche e piatti"])

    // 4) OPERE
    const sqlOpere = `INSERT INTO opere (titolo, autore_id, anno, tecnica, descrizione, immagine, in_evidenza) VALUES (?, ?, ?, ?, ?, ?, ?)`
    await conn.execute(sqlOpere, ["Pumo tradizionale", 1, 2019, "Maiolica smaltata", "Il bocciolo portafortuna della tradizione pugliese", "/immagini/pumo.jpg", true])
    await conn.execute(sqlOpere, ["Testa di donna", 2, 2021, "Maiolica dipinta a mano", "Testa decorativa con corona di fiori gialli e blu", "/immagini/testa.jpg", true])
    await conn.execute(sqlOpere, ["Capasa da olio", 3, 1978, "Terracotta invetriata", "Grande contenitore per conservare l'olio", "/immagini/capasa.png", false])
    await conn.execute(sqlOpere, ["Piatto con gallo", 2, 2015, "Maiolica dipinta a mano", "Piatto da parete con famoso gallo Grottagliese", "/immagini/piatto.png", false])
    await conn.execute(sqlOpere, ["Presepe in ceramica", 1, 1995, "Elaborato in argilla", "Rappresentazione del presepe contestualizzato a Grottaglie", "/immagini/presepe-grottaglie.jpg", false])

    // 5) LABORATORI: il prtimo laboratorio è nel passato per provare i feedback!
    const sqlLaboratori = `INSERT INTO laboratori (titolo, descrizione, data_ora, durata_minuti, posti_totali, prezzo, immagine) VALUES (?, ?, ?, ?, ?, ?, ?)`
    await conn.execute(sqlLaboratori, ["Mani in argilla", "Laboratorio di tornio e modellazione", traGiorni(-20, 10), 120, 10, 25, "/immagini/tornio.jpg"])
    await conn.execute(sqlLaboratori, ["Mani in argilla", "Laboratorio di tornio e modellazione", traGiorni(5, 10), 120, 10, 25, "/immagini/tornio.jpg"])
    await conn.execute(sqlLaboratori, ["Decorare la maiolica", "Pittura a pennello su piastrelle smaltate", traGiorni(12, 9), 90, 8, 20, "/immagini/maiolica.png"])
    await conn.execute(sqlLaboratori, ["Piccoli ceramisti", "Modellazione a mano libera per le scuole primarie", traGiorni(12, 9), 90, 20, 8, "/immagini/ceramisti.png"])
    await conn.execute(sqlLaboratori, ["Visita guidata al museo", "Percorso guidato tra le opere della collezione", traGiorni(8, 10), 60, 20, 5, "/immagini/museo.png"])
    await conn.execute(sqlLaboratori, ["Mostra di maioliche blu", "Visita alla mostra di maioliche smaltate in blu", traGiorni(15, 17), 90, 20, 0, "/immagini/mostra.png"])

    // 6) prenotazioni e un feedback
    const sqlPrenotazioni = `INSERT INTO prenotazioni (utente_id, laboratorio_id, partecipanti) VALUES (?, ?, ?)`
    await conn.execute(sqlPrenotazioni, [2, 1, 2]) //mario, lab passato
    await conn.execute(sqlPrenotazioni, [3, 1, 3]) //giulia, lab passato
    await conn.execute(sqlPrenotazioni, [2, 2, 4]) //mario, lab futuro
    await conn.execute(sqlPrenotazioni, [3, 2, 5]) //giulia, lab futuro / 1posto rimanente
    //feedback
    await conn.execute(`INSERT INTO feedback (prenotazione_id, voto, commento) VALUES (?, ?, ?)`, [2, 5, "Esperienza bellissima"])

    conn.release()
    console.log("Database pronto con dati di esempio");
}

seed()
.catch((err) => console.error("Errore durante il seed", err.message))
.finally(() => db.end()) //chiude il pool e termina il programma
