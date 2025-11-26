/*document.getElementById('searchUsers').addEventListener('submit', async function(e) {
    e.preventDefault();

    // Preparo i dati del form
    const formData = new FormData(this);
    const params = new URLSearchParams(formData);

    console.log("Dati inviati al server:", params.toString());  // Verifica dati inviati

    try {
        const response = await fetch('/api/searchReservationsUser', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params
        });

        if (!response.ok) {
            throw new Error('Errore durante la richiesta al server');
        }

        const html = await response.text();
        console.log("Risposta ricevuta dal server:", html);  // Controlla la risposta del server

        // Nascondi la sezione overview e mostra i risultati
        document.getElementById('overview-section').classList.add('hidden');
        document.getElementById('searchResultsSection').classList.remove('hidden');
        document.getElementById('searchResultsSection').innerHTML = html;

    } catch (error) {
        console.error("Errore nella richiesta:", error);
        document.getElementById('searchResultsSection').innerHTML = 
            '<p class="text-danger">Si è verificato un errore nel caricamento delle prenotazioni.</p>';
    }
});*/
document.addEventListener('DOMContentLoaded', function () {
    const overviewSection = document.getElementById('overview-section');
    const searchResultsSection = document.getElementById('searchResultsSection');
    const searchForm = document.getElementById('searchUsers');
    const backToOverviewBtn = document.getElementById('backToOverview');
    const resultsContent = document.getElementById('resultsContent');

    searchForm.addEventListener('submit', function (e) {
        e.preventDefault();

        // Ottieni i dati del form
        const formData = new FormData(this);
        const params = new URLSearchParams(formData);

        // Richiesta fetch al server
        fetch('/api/searchReservationsUser', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params
        })
        .then(response => {
            if (response.ok) {
                return response.text();
            } else {
                throw new Error('Errore nella ricerca delle prenotazioni.');
            }
        })
        .then(data => {
            // Nasconde la sezione principale e mostra quella con i risultati
            overviewSection.classList.add('hidden');
            searchResultsSection.classList.remove('hidden');
            resultsContent.innerHTML = data; // Carica i risultati nella sezione
        })
        .catch(error => {
            console.error('Errore:', error);
            alert('Si è verificato un errore durante la ricerca.');
        });
    });

    // Gestione click sul bottone "Torna alla panoramica"
    backToOverviewBtn.addEventListener('click', function () {
        overviewSection.classList.remove('hidden');
        searchResultsSection.classList.add('hidden');
    });
});
