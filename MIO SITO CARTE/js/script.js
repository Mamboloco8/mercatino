/* --- CONFIGURAZIONE --- */
const TUO_NUMERO = "393330000000"; 
const USERNAME_TELEGRAM = "tuousername"; 

/* --- LOGICA --- */
let listaDesideri = [];
let filtroAttivo = 'tutte';

// --- 1. FUNZIONE CATALOGO (AGGIORNATA CON IMMAGINI) ---
function caricaCatalogo() {
    const griglia = document.getElementById("griglia");
    griglia.innerHTML = ""; 

    const carteDaMostrare = databaseCarte.filter(carta => {
        if (filtroAttivo === 'tutte') return true;
        return carta.gioco === filtroAttivo;
    });

    carteDaMostrare.forEach(carta => {
        let classeStile = carta.gioco === 'Pokemon' ? 'pk' : 'db';
        let classeTag = carta.gioco === 'Pokemon' ? 'tag-pk' : 'tag-db';
        
        // Se non trovi l'immagine, usa un placeholder grigio
        let imgHtml = carta.immagine 
            ? `<img src="assets/${carta.immagine}" alt="${carta.nome}" class="card-img" onerror="this.src='https://via.placeholder.com/150?text=No+Img'">` 
            : `<div class="no-img">Nessuna Foto</div>`;

        let htmlCarta = `
            <div class="card ${classeStile}">
                <span class="tag ${classeTag}">${carta.gioco}</span>
                
                <div class="img-container">
                    ${imgHtml}
                </div>

                <h3>${carta.nome}</h3>
                <div class="seriale-box">SN: ${carta.seriale}</div>
                <p>Cond: <strong>${carta.cond}</strong></p>
                <button class="add-btn" onclick="aggiungiAllaLista(${carta.id})">Aggiungi</button>
            </div>
        `;
        griglia.innerHTML += htmlCarta;
    });
}

// --- 2. FILTRI ---
function filtra(categoria) {
    filtroAttivo = categoria;
    const body = document.body;
    caricaCatalogo();
    
    document.querySelectorAll('.btn-filtro').forEach(btn => btn.classList.remove('attivo'));
    body.className = ""; 
    
    if(categoria === 'tutte') {
        document.querySelector('.btn-all').classList.add('attivo');
        body.classList.add("sfondo-neutro");
    } else if(categoria === 'Pokemon') {
        document.querySelector('.btn-pk').classList.add('attivo');
        body.classList.add("sfondo-pk");
    } else if(categoria === 'Dragon Ball') {
        document.querySelector('.btn-db').classList.add('attivo');
        body.classList.add("sfondo-db");
    }
}

// --- 3. LISTA ---
function aggiungiAllaLista(id) {
    if (listaDesideri.find(c => c.id === id)) { alert("Carta già presente!"); return; }
    listaDesideri.push(databaseCarte.find(c => c.id === id));
    aggiornaListaVisuale();
}

function rimuoviDaLista(id) {
    listaDesideri = listaDesideri.filter(c => c.id !== id);
    aggiornaListaVisuale();
}

function aggiornaListaVisuale() {
    const elenco = document.getElementById("lista-scambi");
    document.getElementById("conta-carte").innerText = `(${listaDesideri.length})`;
    elenco.innerHTML = "";

    if (listaDesideri.length === 0) {
        elenco.innerHTML = "<li class='vuoto'>Nessuna carta selezionata</li>";
        return;
    }

    listaDesideri.forEach(carta => {
        let stileSeriale = "background:#333; padding:2px 5px; border-radius:3px; font-family:monospace; color:#aaa; font-size:10px;";
        elenco.innerHTML += `
            <li>
                <div>
                    <strong>${carta.nome}</strong><br>
                    <span style="${stileSeriale}">SN: ${carta.seriale}</span>
                </div>
                <span class="btn-remove" onclick="rimuoviDaLista(${carta.id})">✖</span>
            </li>
        `;
    });
}

// --- 4. INVIO ---
function generaTestoMessaggio() {
    const nome = document.getElementById("nome-utente").value;
    const msg = document.getElementById("messaggio-utente").value;
    let testo = `*NUOVA RICHIESTA CARTE* 📦\nUtente: ${nome}\n\n*CARTE:*\n`;
    listaDesideri.forEach(c => {
        let emoji = c.gioco === 'Pokemon' ? '🟡' : '🟠';
        testo += `${emoji} ${c.nome} [SN: ${c.seriale}]\n`;
    });
    if(msg) testo += `\n*Note:* ${msg}`;
    return testo;
}

function inviaWhatsApp() {
    if (listaDesideri.length === 0) { alert("Lista vuota!"); return; }
    window.open(`https://wa.me/${TUO_NUMERO}?text=${encodeURIComponent(generaTestoMessaggio())}`, '_blank');
}

function inviaTelegram() {
    if (listaDesideri.length === 0) { alert("Lista vuota!"); return; }
    navigator.clipboard.writeText(generaTestoMessaggio()).then(() => {
        alert("Copiato! Incolla su Telegram.");
        window.open(`https://t.me/${USERNAME_TELEGRAM}`, '_blank');
    });
}

caricaCatalogo();