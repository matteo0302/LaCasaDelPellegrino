document.getElementById('servicesForm').addEventListener('submit', function(e) {
    e.preventDefault(); // Impedisce il comportamento predefinito del browser

    const formData = new FormData(this);

    fetch('/api/upload-service', {
        method: 'POST',
        body: formData // Invia i dati come FormData
    })
    .then(response => {
        if (response.ok) {
            this.reset(); // Pulisce il form
        } else {
            return response.text().then(text => {
                alert('Errore: ' + text);
            });
        }
    })
    .catch(error => {
        console.error('Errore:', error);
    });
});
