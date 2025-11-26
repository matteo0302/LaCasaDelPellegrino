
"use strict"
document.getElementById('form-register').addEventListener('submit', function(e) {
    e.preventDefault(); // Impedisce il comportamento predefinito del browser
 
     // Raccogli i valori direttamente dagli input
     const nomeU = document.getElementById('name').value;
     const cognomeU = document.getElementById('surname').value;
     const residenzaU = document.getElementById('residence').value;
     const UsI = document.getElementById('rusername').value;
     const pasI = document.getElementById('rpassword').value;
    
     const data = {
         name: nomeU,
         surname: cognomeU,
         residence: residenzaU,
         rusername: UsI,
         rpassword: pasI
     };
     
     fetch('/api/register', {
         method: 'POST',
         body: JSON.stringify(data), // Dati formattati come JSON
         headers: {
             'Content-Type': 'application/json' // Header per dati JSON
         }
     })
     .then(response => {
         if (response.ok) {
             // Gestione successo
             const nomeInput = document.getElementById('name');
             const cognomeInput = document.getElementById('surname');
             const residenzaInput = document.getElementById('residence');
             const usernameInput = document.getElementById('rusername');
             const passwordInput = document.getElementById('rpassword');
 
             // Rimuovi eventuali classi di errore
             nomeInput.classList.remove('input-error');
             cognomeInput.classList.remove('input-error');
             residenzaInput.classList.remove('input-error');
             usernameInput.classList.remove('input-error');
             passwordInput.classList.remove('input-error');
 
             // Aggiungi classi di successo
             nomeInput.classList.add('input-success');
             cognomeInput.classList.add('input-success');
             residenzaInput.classList.add('input-success');
             usernameInput.classList.add('input-success');
             passwordInput.classList.add('input-success');
 
             // Redirect dopo un breve ritardo
             setTimeout(() => window.location.href = '/login', 1000);
         } else {
             return response.text().then(text => {
                 // Gestione errore
                 const nomeInput = document.getElementById('name');
                 const cognomeInput = document.getElementById('surname');
                 const residenzaInput = document.getElementById('residence');
                 const usernameInput = document.getElementById('rusername');
                 const passwordInput = document.getElementById('rpassword');
 
                 // Aggiungi classi di errore
                 nomeInput.classList.add('input-error');
                 cognomeInput.classList.add('input-error');
                 residenzaInput.classList.add('input-error');
                 usernameInput.classList.add('input-error');
                 passwordInput.classList.add('input-error');
 
                 // Pulisci i campi
                 nomeInput.value = '';
                 cognomeInput.value = '';
                 residenzaInput.value = '';
                 passwordInput.value = '';
 
                 alert(text); // Mostra l'errore
             });
         }
     })
     .catch(error => {
         console.error('Errore: ', error);
     });
 });
 
