document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('myModal');
    const btn = document.getElementById('openModalutente');
    const closeBtn = document.querySelector('.close');
  
    // Mostra la modale al click del pulsante
    btn.addEventListener('click', function () {
      modal.style.display = 'block';
    });
  
    // Nasconde la modale al click sulla "X"
    closeBtn.addEventListener('click', function () {
      modal.style.display = 'none';
    });
  
    // Nasconde la modale se l'utente clicca fuori dalla finestra
    window.addEventListener('click', function (event) {
      if (event.target === modal) {
        modal.style.display = 'none';
      }
    });
  });