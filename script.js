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

if (displayRecord) displayRecord.innerText = record;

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
            }
        }
    }, 1000);
}

function togglePausa() {
    if (!giocoAttivo) return;
    isPaused = !isPaused;
    alert(isPaused ? "Gioco in Pausa" : "Si riparte!");
}

function controllaRecord() {
    if (punteggio > record) {
        record = punteggio;
        localStorage.setItem('recordTalpa', record);
        displayRecord.innerText = record;
        alert("Nuovo Record!");
    }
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

btnStart.addEventListener('click', iniziaGioco);

window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'p') togglePausa();
});

document.getElementById('pause-btn').addEventListener('click', togglePausa);

buche.forEach(buca => {
    buca.addEventListener('click', () => {
        if (buca.classList.contains('mole') && !isPaused) {
            punteggio++;
            displayPunti.innerText = punteggio;
            buca.classList.remove('mole');
        }
    });
});
