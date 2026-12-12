// Connessione al database "ceramica" tramite un pool di connessioni
//import mysql2 / promise

const mysql = require("mysql2/promise")

//codici di accesso per il database presi da .env
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    dateStrings: true, //date come testo
    decimalNumbers: true
})

//export del db ceramica
module.exports = db;