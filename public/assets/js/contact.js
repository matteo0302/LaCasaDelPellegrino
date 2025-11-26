
        function formatPhoneNumber(input) {
            // Rimuove tutti i caratteri non numerici
            let phone = input.value.replace(/\D/g, '');
        
            // Aggiunge il formato 123 456 7890
            if (phone.length > 3 && phone.length <= 6) {
                phone = phone.slice(0, 3) + ' ' + phone.slice(3);
            } else if (phone.length > 6) {
                phone = phone.slice(0, 3) + ' ' + phone.slice(3, 6) + ' ' + phone.slice(6, 10);
            }
        
            // Aggiorna il campo input
            input.value = phone;
        }
        
        const form = document.getElementById('contactForm');
        const modal = document.getElementById('modal');
        const modalMessage = document.getElementById('modalMessage');
        const closeModal = document.querySelector('.close');
        
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
        
            // Collega gli elementi del DOM alle variabili
            const name = document.getElementById('name');
            const surname = document.getElementById('surname');
            const email = document.getElementById('email');
            const telephone = document.getElementById('tel');
            const message = document.getElementById('message');
        
            // Raccolta dati
            const formData = {
                name: name.value.trim(),
                surname: surname.value.trim(),
                email: email.value.trim(),
                telephone: telephone.value.trim(),
                message: message.value.trim(),
            };
        
            // Inizializza come validi tutti i campi
            const inputs = [name, surname, email, telephone, message];
            inputs.forEach(input => {
                input.classList.remove('input-error', 'input-success');
            });
        
            // Validazione dei campi (esempio semplice)
            let valid = true;
        
            for (const key in formData) {
                if (!formData[key]) {
                    const input = document.getElementById(key);
                    input.classList.add('input-error');
                    valid = false;
                }
            }
        
            if (!valid) {
                modalMessage.textContent = 'Si prega di compilare tutti i campi.';
                modal.style.display = 'block';
                setTimeout(() => {
                    inputs.forEach(input => input.classList.remove('input-error'));
                }, 1050);
                closeModal.onclick = () => {
                    modal.style.display = 'none';
                };
                
                // Chiudi il modale cliccando fuori di esso
                window.onclick = (event) => {
                    if (event.target === modal) {
                        modal.style.display = 'none';
                    }
                };
                return;
            }
        
            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData),
                });
        
                if (response.ok) {
                    // Aggiungi classi di successo
                    inputs.forEach(input => input.classList.add('input-success'));
                    const result = await response.json();
                    //alert(result.message);
                    modalMessage.textContent = 'La tua richiesta è stata inviata correttamente! \n Grazie per averci contattato.';
                    modal.style.display = 'block';
                    setTimeout(() => {
                        inputs.forEach(input => input.classList.remove('input-success'));
                    }, 250);
                } else {        
                    const error = await response.json();
                    modalMessage.textContent = `Errore: ${error.message}`;
                    modal.style.display = 'block';
                }
                
                
                // Chiudi il modale cliccando sulla "x"
                closeModal.onclick = () => {
                    modal.style.display = 'none';
                };
                
                // Chiudi il modale cliccando fuori di esso
                window.onclick = (event) => {
                    if (event.target === modal) {
                        modal.style.display = 'none';
                    }
                };
            } catch (error) {
                console.error('Errore durante l\'invio:', error);
                alert('Errore durante l\'invio del messaggio.');
            }
        });
        
