"use strict";


document.getElementById('form-search').addEventListener('submit',function(e){
    e.preventDefault();

    const chkin = document.getElementById('arrival');
    const chkout= document.getElementById('departure');
    const nosp  = document.getElementById('guest');

    const checkin = chkin.value;
    const checkout= chkout.value;
    const nospiti= nosp.value;

    //il metodo encodeURIComponent assicura che i dati arrivino nel modo corretto
    const url = `/api/search?checkin=${encodeURIComponent(checkin)}&checkout=${encodeURIComponent(checkout)}&nospiti=${encodeURIComponent(nospiti)}`;

    window.location.href = url;
});