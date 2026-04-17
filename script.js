// ── Stato ──────────────────────────────────────────────────
let sacchetto = []; // numeri ancora da estrarre
let schede = []; // array di oggetti scheda
let partitaOn = false;

const PREMI = ["ambo", "terno", "quaterna", "cinquina", "tombola"];

// ── Elementi DOM ───────────────────────────────────────────
const tabellone = document.querySelector("#tabellone");
const schedeContainer = document.querySelector("#schede-container");
const btnInizio = document.querySelector("#btnInizio");
const btnNumero = document.querySelector("#btnNumero");
const btnReset = document.querySelector("#btnReset");
const estrattoLabel = document.querySelector("#estratto-label");
const estrattoNum = document.querySelector("#estratto-num");
const schedeTitolo = document.querySelector("#schede-titolo");
const toast = document.querySelector("#toast");

// ══════════════════════════════════════════════════════════
// ESERCIZIO 1 — costruisciTabellone()
// ══════════════════════════════════════════════════════════
// Crea le 90 celle del tabellone e le appende all'elemento #tabellone.
// Il tabellone è una griglia di 9 colonne e 10 righe.
//
// Ogni cella deve essere un <div> con:
//   - classe CSS "cella-tabellone"
//   - testo con il numero
//   - id nel formato  t-{numero}  (es: t-15, t-90)
//
// Come sono distribuiti i numeri?
//   colonna 0 → 1, 2, 3 ... 9      (riga 0 = 1, riga 1 = 2 ...)
//   colonna 1 → 10, 11, 12 ... 19
//   colonna 2 → 20, 21, 22 ... 29
//   ...
//   colonna 8 → 80, 81, 82 ... 90

function costruisciTabellone() {}

// ══════════════════════════════════════════════════════════
// ESERCIZIO 2 — shuffle(arr)
// ══════════════════════════════════════════════════════════
// Mescola l'array arr in modo casuale, modificando l'originale.
// La funzione non restituisce nulla.
//
// Suggerimento: Math.random() genera un numero decimale tra 0 e 1.

function shuffle(arr) {}

// ── Funzioni già implementate ───────────────────────────────────────────────
//
// Le funzioni qui sotto sono già scritte e funzionanti.
// Non devi modificarle, ma leggile con attenzione:
// usano alcune strutture che non hai ancora studiato — i Set —
// e capire come funzionano ti servirà per completare gli esercizi successivi.
//
// ── Cos'è un Set? ───────────────────────────────────────────────────────────
//
// Un Set è una collezione di valori UNICI: non può contenere duplicati.
//
//   const s = new Set();       // crea un Set vuoto
//   s.add(5);                  // aggiunge il valore 5
//   s.add(5);                  // ignorato: 5 è già presente
//   s.has(5);                  // → true  (controlla se un valore è presente)
//   s.size;                    // → 1     (numero di elementi)
//
// Rispetto a un array, il Set è più efficiente per verificare
// se un valore è già presente (s.has(n) invece di arr.includes(n)).
//
// ────────────────────────────────────────────────────────────────────────────

// generaScheda()
// --------------
// Genera e restituisce un oggetto che rappresenta una scheda della tombola.
// La scheda ha 3 righe e 9 colonne. Ogni cella contiene un numero o null.
// Ogni riga ha esattamente 5 numeri, scelti rispettando le decine di colonna.

function generaScheda() {
// ranges definisce l'intervallo [min, max] valido per ogni colonna.
// Es: colonna 0 → numeri tra 1 e 9, colonna 1 → tra 10 e 19, ecc.
    const ranges = [
        [1, 9],
        [10, 19],
        [20, 29],
        [30, 39],
        [40, 49],
        [50, 59],
        [60, 69],
        [70, 79],
        [80, 90],
    ];

// Per ogni riga scegliamo 5 colonne casuali su 9.
// shuffle() mescola l'array [0,1,2,...,8] e prendiamo i primi 5 indici.
// Li riordiniamo con sort() per mantenere i numeri in ordine crescente sulla riga.
    const righe = [];
    for (let r = 0; r < 3; r++) {
        const colonne = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        shuffle(colonne);
        righe.push(colonne.slice(0, 5).sort((a, b) => a - b));
    }

// usatiPerCol tiene traccia dei numeri già usati per ogni colonna,
// così evitiamo duplicati sulla stessa scheda.
    const usatiPerColonne = [];
    for (let c = 0; c < 9; c++){
         usatiPerColonne.push([]);
    }

// Costruiamo la griglia celle: array di 3 righe, ognuna con 9 valori (numero o null).
    const celle = [];
    for (let r = 0; r < 3; r++) {
        const riga = [];
        for (let c = 0; c < 9; c++) {
            if (righe[r].includes(c)) {
            // Questa colonna è attiva in questa riga: genera un numero casuale nel suo range.
                const [min, max] = ranges[c];
                let n;
                let tentativi = 0;
                do {
                    n = Math.floor(Math.random() * (max - min + 1)) + min;
                    tentativi++;
                } while (usatiPerColonne[c].includes(n) && tentativi < 50);
                // Salva il numero come "già usato" per questa colonna.
            usatiPerColonne[c].push(n);
            riga.push(n);
        } else {
            // Colonna non attiva in questa riga: cella vuota.
            riga.push(null);
            }
        }
        celle.push(riga);
    }

// Raccogliamo tutti i 15 numeri della scheda in un Set.
// Usiamo un Set perché durante la partita dovremo verificare spesso
// se un numero estratto è presente sulla scheda (con .has()).
    const numeri = new Set();
    celle.forEach((r) =>
        r.forEach((n) => {
            if (n !== null) numeri.add(n);
        }),
    );

    // La funzione restituisce un oggetto con tutto il necessario per gestire la scheda:
    //   celle      → la griglia 3×9
    //   numeri     → Set con i 15 numeri presenti (usato per controlli veloci)
    //   segnati    → Set vuoto, verrà popolato man mano che i numeri vengono estratti
    //   premiVinti → Set vuoto, verrà popolato quando la scheda raggiunge ambo, terno, ecc.
    return { celle, numeri, segnati: new Set(), premiVinti: new Set() };
}

// controllaPremi(schedaIdx)
// -------------------------
// Controlla se la scheda all'indice schedaIdx ha raggiunto nuovi premi
// dopo l'ultimo numero estratto. Restituisce un array con i nuovi premi vinti.

function controllaPremi(schedaIdx) {
    const s = schede[schedaIdx];
    const nuoviPremi = [];

    // Analizziamo ogni riga della scheda.
    s.celle.forEach((riga) => {
    // Filtriamo le celle non vuote (escludiamo i null).
    const numeriFila = riga.filter((n) => n !== null);

    // Tra i numeri della riga, quanti sono già stati estratti?
    // s.segnati è il Set dei numeri estratti che compaiono su questa scheda.
    // .has(n) è il modo per verificare se n è presente nel Set.
    const segnatiFila = numeriFila.filter((n) => s.segnati.has(n));
    const count = segnatiFila.length;

    // In base a quanti numeri sono segnati nella riga, assegniamo il premio.
    let premio = null;
    if (count >= 5) premio = "cinquina";
    else if (count === 4) premio = "quaterna";
    else if (count === 3) premio = "terno";
    else if (count === 2) premio = "ambo";

    // Aggiungiamo il premio solo se non era già stato vinto in precedenza.
    // s.premiVinti è un Set: .has() evita di assegnare lo stesso premio due volte.
    if (premio && !s.premiVinti.has(premio)) {
        s.premiVinti.add(premio);
        nuoviPremi.push(premio);
        aggiornaPremiDOM(schedaIdx);
        }
    });

  // Tombola: tutti i numeri della scheda sono stati estratti.
  // Confrontiamo la dimensione dei due Set: numeri (totale) e segnati (estratti).
    if (s.numeri.size === s.segnati.size && !s.premiVinti.has("tombola")) {
        s.premiVinti.add("tombola");
        nuoviPremi.push("tombola");
        aggiornaPremiDOM(schedaIdx);
    }

    return nuoviPremi;
}

// aggiornaPremiDOM(schedaIdx)
// ---------------------------
// Aggiorna il div#premi-{schedaIdx} mostrando un badge per ogni premio vinto.
// Viene chiamata ogni volta che controllaPremi() assegna un nuovo premio.

function aggiornaPremiDOM(schedaIdx) {
    const s = schede[schedaIdx];
    const premiDiv = document.getElementById(`premi-${schedaIdx}`);
    if (!premiDiv) return;

    // Svuotiamo il contenitore e lo ricostruiamo da zero.
    premiDiv.innerHTML = "";

    // Iteriamo sull'array PREMI (che rispetta l'ordine ambo → tombola)
    // e creiamo un badge solo per i premi già vinti.
    // s.premiVinti è un Set: .has(p) controlla se quel premio è presente.
    PREMI.forEach((p) => {
    if (s.premiVinti.has(p)) {
        const badge = document.createElement("span");
        badge.classList.add("premio-badge");
        if (p === "tombola"){
            badge.classList.add("tombola-badge");
        }
        badge.textContent = p;
        premiDiv.appendChild(badge);
        }
    });
}

// ══════════════════════════════════════════════════════════
// ESERCIZIO 3 — renderSchede()
// ══════════════════════════════════════════════════════════
// Legge l'array globale `schede` e costruisce il DOM per ogni scheda.
//
// Per ogni scheda crea:
//   - un div con classe "scheda" e id "scheda-{idx}"
//   - un titolo con testo "SCHEDA {n}" e classe "scheda-title"
//   - un div con classe "scheda-grid" contenente 27 celle (3 righe × 9 colonne):
//       · se la cella ha un numero → classe "cella-scheda", id "s{idx}-{numero}", testo = numero
//       · se la cella è null       → classe "cella-scheda vuota"
//   - un div con classe "premi-scheda" e id "premi-{idx}" (inizialmente vuoto)
//
// Alla fine: mostra #schede-titolo se ci sono schede, altrimenti nascondilo.
//
// I dati di ogni scheda si trovano in schede[idx].celle  → array 3×9 (numero o null)

function renderSchede() {}

// ══════════════════════════════════════════════════════════
// ESERCIZIO 4 — mostraToast(testo, isTombola)
// ══════════════════════════════════════════════════════════
// Il toast è un div sempre presente nel DOM ma invisibile.
// Diventa visibile aggiungendo la classe CSS "visibile",
// che lo fa scendere dall'alto con una transizione.
// Viene usato per mostrare notifiche temporanee (ambo, terno, tombola…).
//
// La funzione deve:
//   - impostare il testo del toast
//   - aggiungere la classe "visibile" (e "tombola-toast" se isTombola è true)
//   - dopo 2800ms rimuovere le classi per nasconderlo
//   - se chiamata mentre un toast è già visibile, annullare il timer precedente

let toastTimer;
function mostraToast(testo, isTombola = false) {}

// ══════════════════════════════════════════════════════════
// ESERCIZIO 5 — Event listener: btnInizio
// ══════════════════════════════════════════════════════════
// Al click su "Inizia partita":
//   1. Chiedi quante schede vuole l'utente (valore valido: 1–6).
//      Continua a chiedere finché il valore non è valido.
//      Se l'utente annulla il prompt, non fare nulla.
//   2. Inizializza sacchetto con i numeri 1–90 e mescolalo.
//   3. Genera le schede con generaScheda() e renderizzale con renderSchede().
//   4. Svuota l'area "ultimo estratto".
//   5. Rimuovi la classe "estratto" da tutte le celle del tabellone.
//   6. Imposta partitaOn = true.
//   7. Abilita btnNumero e disabilita btnInizio.

btnInizio.addEventListener("click", () => {});

// ══════════════════════════════════════════════════════════
// ESERCIZIO 6 — Event listener: btnNumero
// ══════════════════════════════════════════════════════════
// Al click su "Estrai numero":
//   1. Se la partita non è attiva o il sacchetto è vuoto, esci subito.
//   2. Estrai il prossimo numero dal sacchetto.
//   3. Mostralo nell'area "ultimo estratto".
//   4. Aggiungi la classe "estratto" alla cella corrispondente nel tabellone.
//   5. Per ogni scheda: se il numero è presente, segnalo nella scheda
//      (classe "segnata" sulla cella) e chiama controllaPremi().
//   6. Per ogni nuovo premio vinto chiama mostraToast().
//      Se il premio è "tombola": imposta partitaOn = false e disabilita btnNumero.
//   7. Se il sacchetto è esaurito, termina la partita e mostra un toast.

btnNumero.addEventListener("click", () => {});

// ══════════════════════════════════════════════════════════
// ESERCIZIO 7 — Event listener: btnReset
// ══════════════════════════════════════════════════════════
// Al click su "Reset":
//   - Reimposta sacchetto, schede e partitaOn al loro valore iniziale.
//   - Svuota l'area "ultimo estratto" e il contenitore delle schede.
//   - Rimuovi la classe "estratto" da tutte le celle del tabellone.
//   - Nascondi #schede-titolo.
//   - Disabilita btnNumero e riabilita btnInizio.

btnReset.addEventListener("click", () => {});

// ── Init ───────────────────────────────────────────────────
costruisciTabellone();
