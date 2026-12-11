-- Fondazione Terre di Ceramica: schema del Database MySQL
-- ATTENZIONE: se le tabelle esistono già, vengono cancellate e ricreate vuote
CREATE DATABASE IF NOT EXISTS ceramica CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ceramica;
-- Eliminazione delle tabelle figlie e dopo le tabelle madri
DROP TABLE IF EXISTS feedback,
prenotazioni,
laboratori,
opere,
autori,
utenti;
-- CREAZIONE TABELLE
-- utenti
CREATE TABLE utenti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    cognome VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    ruolo ENUM('utente', 'admin') NOT NULL DEFAULT 'utente',
    creato_il DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- autori
CREATE TABLE autori (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    biografia TEXT
);
-- opere
CREATE TABLE opere (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titolo VARCHAR(150) NOT NULL,
    autore_id INT NOT NULL,
    anno SMALLINT,
    tecnica VARCHAR(100) NOT NULL,
    descrizione TEXT,
    immagine VARCHAR(255),
    in_evidenza BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (autore_id) REFERENCES autori(id)
);
-- laboratori
CREATE TABLE laboratori (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titolo VARCHAR(150) NOT NULL,
    descrizione TEXT,
    data_ora DATETIME NOT NULL,
    durata_minuti INT NOT NULL CHECK (durata_minuti > 0),
    posti_totali INT NOT NULL CHECK (posti_totali > 0),
    prezzo DECIMAL(6, 2) NOT NULL DEFAULT 0 CHECK (prezzo >= 0),
    immagine VARCHAR(255)
);
-- prenotazioni
CREATE TABLE prenotazioni (
    id INT AUTO_INCREMENT PRIMARY KEY,
    utente_id INT NOT NULL,
    laboratorio_id INT NOT NULL,
    partecipanti INT NOT NULL CHECK (partecipanti > 0),
    stato ENUM('confermata', 'annullata') NOT NULL DEFAULT 'confermata',
    creata_il DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (utente_id) REFERENCES utenti(id),
    FOREIGN KEY (laboratorio_id) REFERENCES laboratori(id)
);
-- feedback
CREATE TABLE feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prenotazione_id INT NOT NULL,
    voto TINYINT NOT NULL CHECK (
        voto BETWEEN 1 AND 5
    ),
    commento TEXT,
    creato_il DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prenotazione_id) REFERENCES prenotazioni(id)
);