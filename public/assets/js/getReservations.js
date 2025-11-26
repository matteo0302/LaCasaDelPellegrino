"use strict";

//const { get } = require("../../../routes/page");

document.getElementById('form-sbooking').addEventListener('submit',function(e){
    e.preventDefault();

    const code = document.getElementById('reservationCode');
    const pincode = document.getElementById('pin');

    const rcode = code.value;
    const pcode= pincode.value;

    //il metodo encodeURIComponent assicura che i dati arrivino nel modo corretto
    const url = `/api/search_reservation?code=${encodeURIComponent(rcode)}&pcode=${encodeURIComponent(pcode)}`;

    window.location.href = url;
});