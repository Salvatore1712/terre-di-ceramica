<h1>RACE CONDITION</h1>
<h3>IL PROBLEMA DELL'OVERBOOKING</h3>
<br>
<p>IL problema dell'overbooking nasce quando due persone, nello stesso istante, chiedono 2. posti ciascuna.<br>
Con MySQL le richieste vengono davvero servite in parallelo: mentre una aspetta la risposta di una query, Node lavora sull'altra.<br>
Se il server facesse i passaggi cosi:<br><br>
1) leggere i posti della richiesta A: 2<br>
2) leggere i posti della richiesta B: 2<br>
3) salva la prenotazione A<br>
4) salvat la prenotazione B<br><br>
risulterebbero 4 persone su 2 posti disponibili. Questa situazione è la cosiddetta <strong>RACE CONDITION</strong>: il risultato dipende dall'ordine in cui le operazioni si intrecciano<br><br>
La soluzione è una <strong>transazione</strong> con un <strong>blocco</strong> sulla riga del laboratorio. Una transazione è un gruppo di operazioni eseguite come blocco unico, tutto o niente: si apre con BEGIN, si conferma con COMMIT o si annulla con ROLLBACK. Leggendo il laboratorio con SELECT... FOR UPDATE, MySQL BLOCCA quella riga fino alla fine della transazione: un'altra prenotazione sullo stesso laboratorio deve aspettare il suo turno, e quando legge i posti disponibili trova già la prenotazione precedente.
</p>
<br>
<img src="./Race Condition Prenotazione.png">