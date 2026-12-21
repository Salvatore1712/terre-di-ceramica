# Fondazione Terre di Ceramica

Prototipo realizzato per il **Project Work 22 – "Digitalizzazione dei processi aziendali in un'impresa culturale"** (corso di laurea L-31).

La Fondazione Terre di Ceramica è un piccolo museo e laboratorio di ceramica (simulato) a Grottaglie. L'applicazione web permette di:

- consultare il **catalogo** delle opere e dei loro autori, con ricerca per titolo o autore;
- **prenotare** laboratori didattici, visite guidate e mostre, con controllo dei posti disponibili;
- lasciare un **feedback** (voto da 1 a 5) sui laboratori a cui si è partecipato;
- **amministrare** il catalogo da un'area riservata con alcuni indicatori (prenotazioni, partecipanti, riempimento, voto medio).

Questo file spiega come installare l'applicazione e come provarla. La documentazione di progetto (diagrammi UML, schema ER, analisi della concorrenza) si trova nella cartella `docs/`.

---

## Indice

1. [Tecnologie](#1-tecnologie)
2. [Struttura delle cartelle](#2-struttura-delle-cartelle)
3. [Prerequisiti](#3-prerequisiti)
4. [Installazione passo passo](#4-installazione-passo-passo)
5. [Account di prova e dati di esempio](#5-account-di-prova-e-dati-di-esempio)
6. [Endpoint delle API](#6-endpoint-delle-api)
7. [Guida ai test](#7-guida-ai-test)
8. [Risoluzione dei problemi comuni](#8-risoluzione-dei-problemi-comuni)

---

## 1. Tecnologie

| Parte | Tecnologie |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7 – porta **5173** |
| Backend (API REST) | Node.js, Express 5, express-session, bcrypt, multer (upload immagini) – porta **3001** |
| Database | MySQL 8 (libreria mysql2), database `ceramica` |

In sviluppo il client Vite inoltra al server tutte le richieste che iniziano con `/api` e `/immagini` (vedi `client/vite.config.js`), quindi basta aprire l'indirizzo del client.

---

## 2. Struttura delle cartelle

```
terre-di-ceramica/
├── docs/                  diagrammi e documentazione di progetto
├── server/                backend Express
│   ├── server.js          punto di ingresso (porta 3001)
│   ├── .env.example       modello del file di configurazione
│   ├── test.http          richieste di prova per VS Code REST Client
│   ├── db/                schema.sql (crea il DB), seed.js (dati di esempio), database.js
│   ├── middleware/        auth.js: controllo di login e ruolo admin
│   │                      upload.js: caricamento immagini (multer)
│   ├── routes/            una rotta per risorsa: auth, opere, autori, laboratori,
│   │                      prenotazioni, feedback, dashboard
│   └── public/immagini/   immagini di esempio e foto caricate dall'admin,
│                          servite su /immagini
└── client/                frontend React + Vite
    ├── vite.config.js     proxy verso http://localhost:3001
    └── src/               App.jsx, api.js, AuthContext.jsx, components/, pages/
```

### Pagine dell'interfaccia

| Indirizzo | Pagina | Accesso |
| --- | --- | --- |
| `/` | Home: opere in evidenza e prossimi laboratori | tutti |
| `/opere` | Catalogo con ricerca | tutti |
| `/opere/:id` | Dettaglio di un'opera | tutti |
| `/autori` | Elenco autori con numero di opere | tutti |
| `/laboratori` | Laboratori futuri con posti liberi | tutti |
| `/laboratori/:id` | Dettaglio e modulo di prenotazione | tutti (prenotare richiede login) |
| `/accedi`, `/registrati` | Login e registrazione | tutti |
| `/prenotazioni` | Le mie prenotazioni, annullamento, feedback | utente collegato |
| `/admin` | Dashboard e inserimento dati | solo amministratore |

---

## 3. Prerequisiti

Installare sul computer di prova:

| Software | Versione | Note |
| --- | --- | --- |
| **Node.js** | **22 LTS** (almeno 22.12) oppure 20.19 o successive | Vite 8 richiede `^20.19.0 \|\| >=22.12.0`; gli script del server usano l'opzione `--env-file`, disponibile da Node 20.6. Verifica con `node -v`. npm è incluso in Node. |
| **MySQL** | 8.x | Va bene un'installazione standard (porta **3306**) oppure **MAMP** su macOS (porta **8889**, utente `root`, password `root`). |
| **Git** | qualsiasi recente | Per clonare il repository. |
| Client SQL (facoltativo) | MySQL Workbench, DBeaver o terminale `mysql` | Per eseguire `schema.sql` e ispezionare i dati. |
| VS Code + estensione **REST Client** (facoltativo) | – | Per eseguire le richieste di `server/test.http`. |

Servono anche **due terminali** aperti contemporaneamente: uno per il server, uno per il client.

---

## 4. Installazione passo passo

> I comandi sono per macOS e Linux. Dove differiscono, è indicata la variante per Windows (PowerShell o Prompt dei comandi).

### Passo 1 – Clonare il repository

```bash
git clone https://github.com/Salvatore1712/terre-di-ceramica.git
cd terre-di-ceramica
```

### Passo 2 – Avviare MySQL

- **MySQL standard**: assicurarsi che il servizio sia attivo (su Windows dai Servizi, su macOS dalle Preferenze di Sistema o con `brew services start mysql`).
- **MAMP**: aprire MAMP e premere *Start*; il server MySQL ascolta sulla porta 8889.

Annotare **porta**, **utente** e **password** di MySQL: serviranno al passo 4.

### Passo 3 – Creare il database e le tabelle

Il file `server/db/schema.sql` crea il database `ceramica` (codifica `utf8mb4`) e le tabelle `utenti`, `autori`, `opere`, `laboratori`, `prenotazioni`, `feedback`.

> **Attenzione:** lo script cancella e ricrea le tabelle se esistono già.

Scegliere **uno** dei due modi:

**A. Con MySQL Workbench (o DBeaver)**: aprire una connessione al server MySQL, aprire il file `server/db/schema.sql` ed eseguirlo per intero (icona del fulmine).

**B. Da terminale**, dalla cartella principale del progetto:

```bash
# MySQL standard (porta 3306): chiede la password
mysql -h 127.0.0.1 -P 3306 -u root -p < server/db/schema.sql

# MAMP su macOS (porta 8889, password root); il percorso dipende dalla versione di MAMP
/Applications/MAMP/Library/bin/mysql80/bin/mysql -h 127.0.0.1 -P 8889 -u root -proot < server/db/schema.sql
```

Verifica: `SHOW TABLES FROM ceramica;` deve elencare le 6 tabelle.

### Passo 4 – Configurare il server (file `.env`)

Il server legge la configurazione dal file `server/.env`, che **non è nel repository** perché contiene la password. Si crea copiando il modello:

```bash
cd server
cp .env.example .env          # Windows: copy .env.example .env
```

Aprire `server/.env` e impostare i valori del proprio MySQL:

| Variabile | Significato | Esempio MySQL standard | Esempio MAMP |
| --- | --- | --- | --- |
| `DB_HOST` | indirizzo del server MySQL | `127.0.0.1` | `127.0.0.1` |
| `DB_PORT` | porta di MySQL (non quella dell'API) | `3306` | `8889` |
| `DB_USER` | utente MySQL | `root` | `root` |
| `DB_PASSWORD` | password MySQL | la propria | `root` |
| `DB_NAME` | nome del database | `ceramica` | `ceramica` |
| `SESSION_SECRET` | chiave che firma il cookie di sessione | una stringa lunga a piacere | idem |

### Passo 5 – Installare le dipendenze del server

Sempre nella cartella `server`:

```bash
npm install
```

Installa `express`, `express-session`, `mysql2` e `bcrypt` nella cartella `server/node_modules`.

### Passo 6 – Inserire i dati di esempio

```bash
npm run seed
```

Lo script `server/db/seed.js` svuota le tabelle (`TRUNCATE`), azzera i contatori e inserisce utenti, autori, opere, laboratori, prenotazioni e un feedback. Le date dei laboratori sono calcolate **a partire dal giorno in cui si esegue il seed**, così risultano sempre future (tranne una, lasciata nel passato per provare i feedback).

Esito atteso nel terminale: `Database pronto con dati di esempio`.

Il comando si può ripetere in qualsiasi momento per riportare i dati allo stato iniziale.

### Passo 7 – Avviare il server API

Sempre nella cartella `server`:

```bash
npm run dev
```

Esito atteso: `Server in ascolto sulla porta 3001`. Ogni richiesta ricevuta viene stampata nel terminale (es. `10:15:02 / GET/api/laboratori`).

> `npm run dev` carica il file `.env` (`node --watch --env-file=.env server.js`) e riavvia il server a ogni modifica del codice. In alternativa `npm start` avvia il server con la stessa configurazione ma senza riavvio automatico.

Verifica rapida nel browser: <http://localhost:3001/api/health> deve rispondere `{"stato":"ok"}` e <http://localhost:3001/api/laboratori> deve mostrare un elenco JSON.

**Lasciare aperto questo terminale.**

### Passo 8 – Installare e avviare il client

In un **secondo terminale**, dalla cartella principale del progetto:

```bash
cd client
npm install
npm run dev
```

Esito atteso: Vite mostra `Local: http://localhost:5173/`.

### Passo 9 – Aprire l'applicazione

Aprire <http://localhost:5173> nel browser. Si vede la Home con le opere in evidenza e i prossimi laboratori. Per accedere usare uno degli account del paragrafo seguente.

Per fermare server e client: `Ctrl + C` nei rispettivi terminali.

---

## 5. Account di prova e dati di esempio

### Account

| Ruolo | Nome | Email | Password | Cosa può fare |
| --- | --- | --- | --- | --- |
| Amministratore | Anna Lenti | `admin@ceramica.it` | `admin123` | tutto, più dashboard e inserimento di opere, autori e laboratori |
| Utente | Mario Rossi | `mario@example.com` | `mario123` | prenotare, annullare, lasciare feedback |
| Utente | Giulia Bianchi | `giulia@example.com` | `giulia123` | come sopra |

Le password sono salvate nel database solo come hash bcrypt (colonna `password_hash`).

### Dati inseriti dal seed

**Laboratori** (G = giorno di esecuzione del seed):

| id | Titolo | Data | Posti | Prezzo | Prenotati | Nota |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mani in argilla | G − 20, ore 10 | 10 | 25 € | 5 | **già svolto**: serve per provare i feedback, non compare nell'elenco |
| 2 | Mani in argilla | G + 5, ore 10 | 10 | 25 € | 9 | **1 solo posto libero**: serve per provare il "posti esauriti" |
| 3 | Decorare la maiolica | G + 12, ore 9 | 8 | 20 € | 0 | |
| 4 | Piccoli ceramisti | G + 12, ore 9 | 25 | 8 € | 0 | |
| 5 | Visita guidata al museo | G + 8, ore 10 | 20 | 5 € | 0 | |
| 6 | Mostra di maioliche blu | G + 15, ore 17 | 20 | gratis | 0 | |

**Prenotazioni**:

| id | Utente | Laboratorio | Partecipanti | Feedback |
| --- | --- | --- | --- | --- |
| 1 | Mario | 1 (svolto) | 2 | nessuno: **Mario può lasciarlo** |
| 2 | Giulia | 1 (svolto) | 3 | voto 5 "Esperienza bellissima" |
| 3 | Mario | 2 (futuro) | 4 | – |
| 4 | Giulia | 2 (futuro) | 5 | – |

**Opere**: Pumo tradizionale e Testa di donna (in evidenza), Capasa da olio, Piatto con gallo. **Autori**: Ceramiche De Luca, Bottega Saracino, Bottega Ionica.

---

## 6. Endpoint delle API

- **URL base**: `http://localhost:3001/api` (dal client si usa `/api`, inoltrato dal proxy di Vite).
- **Formato**: richieste e risposte in JSON (`Content-Type: application/json`). Fanno eccezione `POST /api/opere` e `POST /api/laboratori`, che accettano anche `multipart/form-data` per allegare una foto (vedi [Caricamento delle immagini](#caricamento-delle-immagini)).
- **Autenticazione**: dopo il login il server imposta il cookie `connect.sid`; il browser lo rinvia automaticamente a ogni richiesta. Con curl usare `-c cookie.txt -b cookie.txt`.
- **Errori**: corpo `{ "errore": "messaggio" }` con il codice HTTP appropriato.

Legenda permessi: **Pubblico** = nessun login; **Utente** = login richiesto (qualsiasi ruolo); **Admin** = solo ruolo `admin`.


| Metodo | Percorso | Permesso | Descrizione | Successo |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Pubblico | Controllo che il server sia acceso: `{ "stato": "ok" }` | 200 |
| POST | `/api/auth/registrazione` | Pubblico | Crea un utente (ruolo `utente`) e lo collega subito | 201 |
| POST | `/api/auth/login` | Pubblico | Login con email e password | 200 |
| POST | `/api/auth/logout` | Pubblico | Chiude la sessione e cancella il cookie | 200 |
| GET | `/api/auth/me` | Pubblico | Utente collegato, oppure `null` | 200 |
| GET | `/api/opere` | Pubblico | Catalogo; filtri `?cerca=testo` e `?evidenza=1` | 200 |
| GET | `/api/opere/:id` | Pubblico | Una opera con il nome dell'autore | 200 |
| POST | `/api/opere` | Admin | Inserisce un'opera, con foto facoltativa (campo `immagine`) | 201 |
| PUT | `/api/opere/:id` | Admin | Sostituisce i dati di un'opera | 200 |
| DELETE | `/api/opere/:id` | Admin | Elimina un'opera | 204 |
| GET | `/api/autori` | Pubblico | Autori con `numero_opere` | 200 |
| GET | `/api/autori/:id` | Pubblico | Un autore con l'array delle sue `opere` | 200 |
| POST | `/api/autori` | Admin | Inserisce un autore | 201 |
| GET | `/api/laboratori` | Pubblico | Laboratori **futuri**, ordinati per data, con `posti_prenotati` e `posti_liberi` | 200 |
| GET | `/api/laboratori/:id` | Pubblico | Un laboratorio (anche passato) con i posti | 200 |
| POST | `/api/laboratori` | Admin | Inserisce un laboratorio, con foto facoltativa (campo `immagine`) | 201 |
| POST | `/api/prenotazioni` | Utente | Prenota posti in un laboratorio (transazione) | 201 |
| GET | `/api/prenotazioni/mie` | Utente | Prenotazioni dell'utente collegato, con eventuale voto | 200 |
| PATCH | `/api/prenotazioni/:id/annulla` | Utente | Annulla una propria prenotazione futura | 200 |
| GET | `/api/prenotazioni` | Admin | Tutte le prenotazioni con dati di utente e laboratorio | 200 |
| POST | `/api/feedback` | Utente | Voto 1–5 su una propria prenotazione di un laboratorio concluso | 201 |
| GET | `/api/dashboard` | Admin | Indicatori generali e riempimento per laboratorio | 200 |

Le immagini sono servite come file statici: `GET http://localhost:3001/immagini/<nome-file>` (es. `/immagini/pumo.jpg`).

### Caricamento delle immagini

Dall'area Admin, i moduli "Nuova opera" e "Nuovo laboratorio" permettono di allegare una foto. Il client invia i dati come `multipart/form-data` (oggetto `FormData`) e il server li legge con il middleware **multer** (`server/middleware/upload.js`).

| Regola | Valore |
| --- | --- |
| Nome del campo file | `immagine` (un solo file per richiesta) |
| Formati ammessi | JPG, PNG, WEBP |
| Dimensione massima | 2 MB |
| Dove finisce il file | `server/public/immagini/`, con un nome univoco generato dal server (`<timestamp>-<uuid>.<estensione>`) |
| Cosa finisce nel database | solo il percorso pubblico, es. `/immagini/1797779925582-59ae....png`, nella colonna `immagine` |

| Errore | Codice | Messaggio |
| --- | --- | --- |
| File oltre 2 MB | 413 | `L'immagine supera il limite di 2MB` |
| Formato non ammesso | 400 | `Sono ammesse solo immagini JPG, PNG, WEBP` |
| Campo file con nome diverso da `immagine` | 400 | `Upload non valido: Unexpected field` |

Se i dati del modulo non sono validi, il server cancella la foto appena caricata, così sul disco non restano file orfani.

---

## 7. Guida ai test

I test si possono eseguire in tre modi: **dall'interfaccia**, con **VS Code REST Client** (`server/test.http`) o con **curl**. Prima di iniziare eseguire `npm run seed` per partire da dati noti.

### 7.1 Test dall'interfaccia (http://localhost:5173)

| # | Azione | Risultato atteso |
| --- | --- | --- |
| T1 | Aprire la Home | Opere in evidenza (Pumo, Testa di donna) e prossimi laboratori |
| T2 | Opere → cercare "pumo" | Compare solo "Pumo tradizionale" |
| T3 | Aprire un'opera | Dettaglio con autore, tecnica, anno e immagine |
| T4 | Autori | Tre autori con il numero di opere |
| T5 | Laboratori | 5 laboratori futuri con posti liberi; "Mani in argilla" (id 2) ha 1 posto libero |
| T6 | Senza login, aprire Prenotazioni | Reindirizzamento alla pagina Accedi |
| T7 | Accedi con password errata | Messaggio di errore, nessun accesso |
| T8 | Accedi come `mario@example.com` / `mario123` | Nell'header compare il pulsante "Esci (Mario)", nessuna voce Admin |
| T9 | Prenotare 5 posti nel laboratorio con 1 posto libero | Errore "Posti liberi insufficienti: liberi 1 posti" |
| T10 | Prenotare 2 posti in "Decorare la maiolica" | Prenotazione confermata; i posti liberi scendono da 8 a 6 |
| T11 | Prenotazioni → annullare la prenotazione appena fatta | Stato "annullata"; i posti tornano 8 |
| T12 | Prenotazioni → cliccare una delle 5 stelle sul laboratorio già svolto | "Grazie per il tuo feedback!"; le stelle cliccabili lasciano il posto al voto dato (un secondo voto via API riceve 409) |
| T13 | Logout, Registrati con un nuovo utente | Utente creato e già collegato |
| T14 | Registrarsi di nuovo con la stessa email | Errore "Email già registrata" |
| T15 | Accedi come `admin@ceramica.it` / `admin123` → Admin | Dashboard con indicatori, elenco prenotazioni, moduli di inserimento |
| T16 | Da Admin inserire un laboratorio futuro | Compare nella pagina Laboratori |
| T17 | Da Admin inserire un'opera | Compare nel catalogo |
| T18 | Da Admin inserire un'opera con una foto JPG sotto i 2 MB | Compare nel catalogo con la foto; il file è in `server/public/immagini` |
| T19 | Da Admin inserire un laboratorio con una foto PNG | Compare nella pagina Laboratori con la foto |
| T20 | Allegare una foto oltre i 2 MB | Errore "L'immagine supera il limite di 2MB" (413), nessun file salvato |
| T21 | Allegare un file non immagine (es. PDF, scegliendo "Tutti i file" nella finestra) | Errore "Sono ammesse solo immagini JPG, PNG, WEBP" (400) |
| T22 | Inserire un laboratorio con foto ma con 0 posti | Errore "I posti devono essere almeno 1" (400); il numero di file in `server/public/immagini` non cambia |

### 7.2 Test con VS Code REST Client

1. Installare l'estensione **REST Client** (autore Huachao Mao).
2. Aprire `server/test.http`.
3. Cliccare **Send Request** sopra ogni richiesta, nell'ordine. REST Client conserva il cookie di sessione tra una richiesta e l'altra, quindi dopo la richiesta di login le successive risultano autenticate.

### 7.3 Test con curl (scenario completo)

Dalla cartella principale, con il server avviato e il seed appena eseguito:

```bash
B=http://localhost:3001/api

# Lettura pubblica
curl -s $B/laboratori
curl -s "$B/opere?cerca=pumo"

# Prenotare senza login -> 401
curl -s -i -X POST $B/prenotazioni -H "Content-Type: application/json" \
  -d '{"laboratorio_id":2,"partecipanti":1}'

# Login di Mario (salva il cookie in cookie.txt)
curl -s -c cookie.txt -X POST $B/auth/login -H "Content-Type: application/json" \
  -d '{"email":"mario@example.com","password":"mario123"}'

# Più posti di quelli liberi -> 409
curl -s -i -b cookie.txt -X POST $B/prenotazioni -H "Content-Type: application/json" \
  -d '{"laboratorio_id":2,"partecipanti":5}'

# Prenotazione valida -> 201
curl -s -i -b cookie.txt -X POST $B/prenotazioni -H "Content-Type: application/json" \
  -d '{"laboratorio_id":3,"partecipanti":2}'

# Le mie prenotazioni
curl -s -b cookie.txt $B/prenotazioni/mie

# Feedback sul laboratorio già svolto (prenotazione 1 di Mario) -> 201, ripetuto -> 409
curl -s -i -b cookie.txt -X POST $B/feedback -H "Content-Type: application/json" \
  -d '{"prenotazione_id":1,"voto":4,"commento":"Molto istruttivo"}'

# Dashboard da utente normale -> 403
curl -s -i -b cookie.txt $B/dashboard

# Login admin e dashboard -> 200
curl -s -c admin.txt -X POST $B/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@ceramica.it","password":"admin123"}'
curl -s -b admin.txt $B/dashboard

# Opera con foto (multipart/form-data, opzione -F) -> 201
curl -s -i -b admin.txt -X POST $B/opere \
  -F titolo="Vaso di prova" -F autore_id=1 -F tecnica="Maiolica" \
  -F immagine=@server/public/immagini/pumo.jpg
```

Con `-F` curl costruisce da solo il corpo multipart e l'intestazione `Content-Type` con il boundary: non va aggiunto `-H "Content-Type: ..."`.

Su Windows usare il Prompt dei comandi con `curl.exe` e sostituire gli apici singoli con doppi apici, facendo l'escape di quelli interni (`"{\"email\":\"...\"}"`), oppure usare REST Client.

### 7.4 Test di concorrenza (race condition)

Con il seed appena eseguito il laboratorio 2 ha un solo posto libero. Lanciando in parallelo due prenotazioni da 1 posto con due utenti diversi, una sola deve ottenere **201** e l'altra **409**. L'analisi completa e il diagramma di sequenza sono in `docs/Race Condition.md` e `docs/Race Condition Prenotazione.png`.

```bash
curl -s -c giulia.txt -X POST $B/auth/login -H "Content-Type: application/json" \
  -d '{"email":"giulia@example.com","password":"giulia123"}'
curl -s -b cookie.txt -X POST $B/prenotazioni -H "Content-Type: application/json" -d '{"laboratorio_id":2,"partecipanti":1}' &
curl -s -b giulia.txt -X POST $B/prenotazioni -H "Content-Type: application/json" -d '{"laboratorio_id":2,"partecipanti":1}' &
wait
```

---

## 8. Risoluzione dei problemi comuni

| Sintomo | Causa probabile | Soluzione |
| --- | --- | --- |
| `npm run seed` o il server stampano `ECONNREFUSED 127.0.0.1:...` | MySQL spento o porta errata in `.env` | Avviare MySQL/MAMP; controllare `DB_PORT` (3306 standard, 8889 MAMP). **Non** usare 3001, che è la porta dell'API |
| `Access denied for user 'root'@'localhost'` | Password o utente errati | Correggere `DB_USER` e `DB_PASSWORD` in `server/.env` |
| `Unknown database 'ceramica'` | Passo 3 non eseguito | Eseguire `server/db/schema.sql` |
| `Table 'ceramica.xxx' doesn't exist` | Schema creato solo in parte | Rieseguire `schema.sql`, poi `npm run seed` |
| `node: .env: not found` | File `.env` mancante nella cartella `server` | Ripetere il passo 4 (copia di `.env.example`) |
| `secret option required for sessions` | `SESSION_SECRET` vuoto in `server/.env`, oppure server avviato con `node server.js` senza `--env-file` | Compilare `SESSION_SECRET` e avviare con `npm run dev` o `npm start` |
| `bad option: --env-file` | Node.js troppo vecchio | Installare Node 22 LTS |
| `EADDRINUSE: address already in use :::3001` | Un altro processo usa la porta 3001 (es. un server lasciato aperto) | Chiudere l'altro terminale, oppure su macOS/Linux `lsof -i :3001` e `kill <PID>` |
| Vite chiede di usare la porta 5174 | 5173 già occupata | Va bene: aprire l'indirizzo indicato da Vite |
| La pagina si apre ma gli elenchi sono vuoti e nel terminale di Vite compare `http proxy error ... ECONNREFUSED` | Server API non avviato | Avviare il server (passo 7) nel primo terminale |
| I laboratori non compaiono | Seed eseguito molti giorni prima: le date sono diventate passate | Rieseguire `npm run seed` |
| Dopo il riavvio del server si risulta scollegati | Le sessioni sono in memoria (MemoryStore) e si perdono al riavvio | Rifare il login (comportamento previsto in sviluppo) |
| Errori di installazione di `bcrypt` | Modulo nativo: mancano gli strumenti di compilazione per la propria piattaforma | Aggiornare Node all'ultima LTS e ripetere `npm install`; su Windows installare i "Build Tools" di Visual Studio |
| Immagini non visibili | Server non avviato o file mancante in `server/public/immagini` | Verificare `http://localhost:3001/immagini/pumo.jpg` |
| Upload: "L'immagine supera il limite di 2MB" | Foto troppo pesante | Ridurre o comprimere l'immagine (es. esportarla in JPG o WEBP) |
| Upload: "Sono ammesse solo immagini JPG, PNG, WEBP" | Formato diverso (es. HEIC delle foto iPhone) | Convertire la foto in JPG prima di caricarla |

---

<p align="center">
  <a href="http://www.salvatorederoma.it"><img src="client/public/ICONA.svg" alt="Logo dell'autore" width="50" height="50"></a>
</p>
<p align="center">
  <em>Progetto didattico – Project Work 22, corso di laurea L-31</em><br>
  <a href="http://www.salvatorederoma.it">salvatorederoma.it</a> · <a href="https://github.com/Salvatore1712">GitHub</a>
</p>
