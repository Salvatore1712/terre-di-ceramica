# Fondazione Terre di Ceramica

Prototipo del project work PW 22: piattaforma web per un piccolo museo e laboratorio di ceramica (simulato) a Grottaglie.
Digitalizza il catalogo delle opere e la prenotazione dei laboratori didattici, con una dashboard per l'amministrazione.

## Tecnologie

- **Backend**: Node.js, Express, express-session, bcrypt
- **Database**: MySQL, (libreria mysql2), in locale con MAMP
- **Frontend**: React, Vite, React Router

## Avvio in locale

Servono Node.js 22 LTS, MAMP (o altro server MySQL) e due terminali.

1. Avvia MAMP e il suo server MySQL (porta 8889, utente "root, password "root").
2. Apri "server/db/schema.sql" in MySQL Workbench ed eseguilo: crea il database "ceramica" e le tabelle.
3. Avvia backend e frontend:

```bash
# Terminale 1: backend su http://localhost:3001
cd server
npm install
cp .env.example .env # controlla porta e password di MySQL
npm run seed # inserisce i dati di esempio
npm run dev

# Terminale 2: frontend su http://localhost:5173
cd client
npm install
npm run dev
```

Apri http://localhost:5173.

## Account di prova
| Ruolo | Email | Password |
| --- | --- | --- |
| Amministratore | admin@ceramica.it | admin123 |
| Utente | mario@example.com | mario123 |
| Utente | giulia@example.com | giulia123 |

## Struttura
````
server/ API REST (routes/, middleware/, db/)
client/ interfaccia React (pages/, components/)
````

Le prove delle API sono nel file `server/test.http`(estensione REST Client di VS Code)