# Progetto di esercitazione

Implementare un gestionale per una biblioteca dove verranno salvati i libri presenti, relazionati ai loro autori. Opzionalmente taggare i libri per il loro genere.

Implementare l’accesso al database utilizzando Entity Framework Core, implementando la relazione libro -autore.

Implementare il front-end utilizzando un framework a piacere

Implementare inserimento, modifica, cancellazione di autori e libri.


## Istruzioni per la compilazione del progetto
### Per creazione migrazioni
Posizionarsi nella directory del progetto e lanciare "dotnet ef migrations add $nomeMigrazione"

### Aggiornamento db
Posizionarsi nella directory del progetto e lanciare "dotnet ef database update"

### Per lanciare il progetto
Posizionarsi nella directory del progetto e lanciare "dotnet run"

### Per lanciare il frontend
Posizionarsi nella cartella UI, lanciare "npm install" se è il primo avvio, lanciare "ng serve"
