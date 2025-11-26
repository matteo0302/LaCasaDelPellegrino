//ogni volta che viene invocata chiude la sezione aperta e mostra quella giusta
function showSection(sectionId) {

    document.querySelectorAll('section').forEach(section => { 
        section.style.display = 'none'; // Nasconde tutte le sezioni
    });

    // Mostra solo la sezione richiesta tramite il suo ID
    document.getElementById(sectionId).style.display = 'block';
}
function getReservations(){
    const mese=document.getElementById('month').value;
    const anno=document.getElementById('anno').value;

    
    if(!mese || !anno)
    {
        alert("Inserisci mese e anno");
        return;
    }
    window.location.href=`/reservedarea?mese=${encodeURIComponent(mese)}&anno=${encodeURIComponent(anno)}`;
}


// Seleziona gli elementi
const modal = document.getElementById("myModal");
const openModalBtn = document.getElementById("openModalutente");
const closeModal = document.querySelector(".close");


function deleteCamera(buttonElement) {
    const idcamera = buttonElement.getAttribute("data-idcamera");
    const loadingSpinner = document.getElementById(`loadingSpinner-${idcamera}`);

    loadingSpinner.style.display = "block"; // Mostra lo spinner di caricamento

    fetch(`/deleteCamera/${idcamera}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        // Nasconde lo spinner di caricamento
        loadingSpinner.style.display = "none";

        if (!response.ok) {
            throw new Error("Errore nella cancellazione della camera.");
        }

        return response.json(); // Restituisce il JSON della risposta
    })
    .then(data => {
        // Trova l'elemento che contiene la camera e rimuovil
        console.log(data);
        const cameraElement = buttonElement.closest('.row prenotazione'); // Usa il selettore corretto
        if (cameraElement) {
            cameraElement.remove(); // Rimuove l'elemento dal DOM
            // location.reload(); // Commentato per evitare un ricaricamento della pagina
        }
    })
    .catch(error => {
        console.error(error);
        alert("Si è verificato un errore durante la cancellazione della camera:",error);
        loadingSpinner.style.display = "none"; // nascondi lo spinner in caso di errore
    });
}

// Funzione per invertire una data
function invertDate(dateString) {
    const parts = dateString.split('-'); // Divide la stringa in [YYYY, MM, DD]
    return `${parts[2]}-${parts[1]}-${parts[0]}`; // Riorganizza come DD-MM-YYYY
}


document.querySelectorAll('.change-date').forEach(element => {
    const originalDate = element.textContent; // Ottieni la data originale
    element.textContent = invertDate(originalDate); // Aggiorna con la data invertita
});

