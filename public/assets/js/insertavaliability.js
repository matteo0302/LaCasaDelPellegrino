document.getElementById('avaliabilityForm').addEventListener('submit', function(e) {
    e.preventDefault();

    // Converti FormData in URLSearchParams
    const formData = new FormData(this);
    const params = new URLSearchParams(formData);

    fetch('/api/upload-avaliability', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
    })
    .then(response => {
        if (response.ok) {
            this.reset(); // Pulisce il form
            formData.classList.remove('input-error');
            formData.classList.add('input-success');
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
