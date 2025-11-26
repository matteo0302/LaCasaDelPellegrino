"use strict";

document.getElementById('form-login').addEventListener('submit', function(e) {
    e.preventDefault(); // Impedisce il comportamento predefinito del form (evitare il reload della pagina)

    // Prendo dal form i valori di email e password
    const usernameInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    const username = usernameInput.value;
    const password = passwordInput.value;

    fetch('/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            //'Accept': 'application/json'
        },
        body: JSON.stringify({ username, password })
    })
    .then(response => {
        if (response.ok) {
            console.log("Login riuscito");

            // Rimuovo eventuali classi di errore, aggiungo quelle di successo
            usernameInput.classList.remove('input-error');
            passwordInput.classList.remove('input-error');
            usernameInput.classList.add('input-success');
            passwordInput.classList.add('input-success');

            // Controllo se ci sono dei parametri o la risposta per fare il reindirizzamento
            return response.json();  // Supponiamo che il server ritorni un JSON con l'URL di redirect
        } else {
            return response.text().then(text => {
                // Gestisco l'errore di login
                console.log("Errore di login:", text);
                usernameInput.classList.add('input-error');
                passwordInput.classList.add('input-error');
                usernameInput.value = '';
                passwordInput.value = '';
            });
        }
    })
    .then(data => {
        if (data && data.redirectTo) {
            // Se il server restituisce un URL di reindirizzamento, uso quello
            setTimeout(() => window.location.href = data.redirectTo, 1000); // Es. /reservedarea
        } else {
            // Se non c'è un reindirizzamento, non fare nulla o fai un altro comportamento
            console.log("Nessun reindirizzamento specificato, la pagina rimarrà la stessa.");
        }
    })
    .catch(error => {
        console.error('Errore:', error);
        usernameInput.classList.add('input-error');
        passwordInput.classList.add('input-error');
    });
});
