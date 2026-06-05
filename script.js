const nome_gioco= "Acchiappa la talpa";
let nomeGiocatore = localStorage.getItem('nomeGiocatoreTalpa');

if (!nomeGiocatore) {
    window.location.href = 'index.html';
} else {
    document.getElementById('player-name').innerText = nomeGiocatore;
}

let punteggio = 0;
let tempoRimasto = 30;
let giocoAttivo = false;
let isPaused = false;
let bucaPrecedente;
let timer;

let record = localStorage.getItem('recordTalpa') || 0;

const btnStart = document.getElementById('start-btn');
const displayPunti = document.getElementById('score');
const displayTempo = document.getElementById('time');
const displayRecord = document.getElementById('high-score');
const buche = document.querySelectorAll('.hole');

if (displayRecord) {
    displayRecord.innerText = record;
}

function iniziaGioco() {
    if (giocoAttivo) return; 
    
    punteggio = 0;
    tempoRimasto = 30;
    giocoAttivo = true;
    isPaused = false;
    
    displayPunti.innerText = punteggio;
    displayTempo.innerText = tempoRimasto;
    
    avviaTimer();
    appareTalpa();
}

function avviaTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        if (!isPaused) {
            tempoRimasto--;
            displayTempo.innerText = tempoRimasto;
            
            if (tempoRimasto <= 0) {
                clearInterval(timer);
                giocoAttivo = false;
                controllaRecord();
                alert("Fine! Punteggio: " + punteggio);
                dati();
            }
        }
    }, 1000);
}

function togglePausa() {
    if (!giocoAttivo) return;
    isPaused = !isPaused;
    alert(isPaused ? "Gioco in Pausa" : "Si riparte!");
}

function appareTalpa() {
    if (!giocoAttivo) return;
    
    if (isPaused) {
        setTimeout(appareTalpa, 100);
        return;
    }

    const indice = Math.floor(Math.random() * buche.length);
    const buca = buche[indice];

    if (buca === bucaPrecedente) return appareTalpa();
    bucaPrecedente = buca;

    buca.classList.add('mole');

    setTimeout(() => {
        buca.classList.remove('mole');
        if (giocoAttivo) appareTalpa();
    }, 800); 
}

function controllaRecord() {
    if (punteggio > record) {
        record = punteggio;
        localStorage.setItem('recordTalpa', record);
        if (displayRecord) displayRecord.innerText = record;
        alert("Nuovo Record Locale!");

        const datiDaInviare = {
            title: nomeGiocatore,
            body: `Ha totalizzato ${record} punti!`,
            userId: 1
        };

        console.log("Inviando il record al server online...");

        fetch('https://jsonplaceholder.typicode.com/posts', {
            method: 'POST',
            body: JSON.stringify(datiDaInviare),
            headers: {
                'Content-type': 'application/json; charset=UTF-8',
            },
        })
        .then(risposta => {
            if (!risposta.ok) {
                throw new Error("Risposta del server non valida: " + risposta.status);
            }
            return risposta.json();
        })
        .then(datiRicevuti => {
            console.log("Risposta server:", datiRicevuti);
            alert(`Record di ${nomeGiocatore} salvato nel cloud! (ID: ${datiRicevuti.id})`);
        })
        .catch(errore => {
            console.error("Errore durante il salvataggio online:", errore);
            alert("Impossibile salvare il record online. Dati salvati solo localmente.");
        });
    }
}

btnStart.addEventListener('click', iniziaGioco);

document.getElementById('pause-btn').addEventListener('click', togglePausa);

window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'p') togglePausa();
});

buche.forEach(buca => {
    buca.addEventListener('click', () => {
        if (buca.classList.contains('mole') && !isPaused) {
            punteggio++;
            displayPunti.innerText = punteggio;
            buca.classList.remove('mole');
        }
    });
});

function dati() {

    const parametri = {
        nomeGioco: nome_gioco,
        nomeSquadra: nomeGiocatore,
        punteggio: punteggio
    };

    const url = new URL("https://arcade3d.vercel.app/api/assegna-punti");
    url.search = new URLSearchParams(parametri).toString();
fetch(url)
    .then(response => {
    if (!response.ok) {
        throw new Error('Errore HTTP del Server: ${response.status}');
    }
    return response.json();
    })
    .then(data=> {
    console.log("Risposta ricevuta da Vercel API:", data);
    if (data.success) {
        console.log("Scrittura sul DB completata con successo!");
    } else {
        console.error("L'API ha risposto con un errore:", data.error);
    }
    })
    .catch(error => {
        console.error('Errore durante la chiamata di salvataggio:', error);
    });
}