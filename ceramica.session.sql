USE ceramica;
SELECT p.id AS prenotazione,
    CONCAT(u.nome, ' ', u.cognome) AS utente,
    l.titolo AS laboratorio,
    DATE_FORMAT(l.data_ora, '%d/%m/%Y %H:%i') AS data,
    p.partecipanti,
    p.stato
FROM prenotazioni p
    JOIN utenti u ON u.id = p.utente_id
    JOIN laboratori l ON l.id = p.laboratorio_id
ORDER BY l.data_ora,
    utente;