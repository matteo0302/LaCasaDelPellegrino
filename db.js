"use strict";

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');
const { deepStrictEqual } = require('assert');

const dbPath= path.join(__dirname,'server_resource','database.db');
const db = new sqlite3.Database(dbPath, (err) =>{
    if(err)
    {
        console.error('Errore di connessione al database:', err.message);
    }
    else
    {
        console.log('Connesso al database');
    }
});

//Configurazione del bcrypt per criptare usernarme e password 
const saltRounds=10;




//Funzione per ottenere un utente tramite username(email)
const verifyUser = (rusername,callback) => {
    const selectQuery = 'SELECT * FROM Users WHERE Username = ?';
    console.log('Eseguo la query:', selectQuery, 'con username:', rusername);
    db.get(selectQuery, [rusername], (err, user) => {
        if (err) {
            console.error('Errore durante la query SELECT', err); // Log dell'errore
            callback(err, null);
        }
        if (user) {
            // Username già presente
            callback(null, user);//restituisce il nome dell' utente presente nel db
        }
        if(!user && !err)
            callback(null, null);  // Utente non trovato, ritorna null
    });
};

const getUserById = (id, callback) => {
    const query = 'SELECT * FROM Users WHERE id = ?';
    db.get(query, [id], (err, row) => {
      if (err) {
        console.error('Errore nella query:', err.message);
        callback(err, null);
      } else {
        callback(null, row);
      }
    });
  };
//Funzione per la registrazione di un utente
const registerUser= (surname, name, residence, rusername, rpassword,callback) =>{
    bcrypt.hash(rpassword, saltRounds, (err, hashedPassword) => {
        if (err) {
            console.error('Errore durante l\'hashing della password', err); // Log errore durante l'hashing
            return callback(err);
        }

        // Query di inserimento
        const insertQuery = 'INSERT INTO Users (surname, name, residence, Username, rpassword, Privileges) VALUES (?, ?, ?, ?, ?, ?)';
        const params = [surname, name, residence, rusername, hashedPassword, '0'];

        db.run(insertQuery, params, function (err) {
            if (err) {
                console.error('Errore durante la query INSERT', err); // Log errore query di inserimento
                return callback(err);
            }

            // Utente registrato con successo
            callback(null, this.lastID);
        });
    
});
};

//Funzione inserimento di una camera
const insertroom = (idcamera,namecamera,description,services,guests,callback) => {
    const insertQuery='INSERT INTO room (idcamera,namecamera,description,services,guests) VALUES (?,?,?,?,?)';
    const params = [idcamera,namecamera,description,services,guests];

    db.run(insertQuery, params, function (err){
        if (err){
        console.error('Errore inserimento camera', err);
        return callback(err);
        }

        callback(null);
    });
};
const insertroomImages = (idcamera,image_path,callback) => {
    const insertQuery = 'INSERT INTO room_images(room_id, image_path) VALUES (?,?)';
    const params = [idcamera,image_path];
    db.run(insertQuery, params, function(err){
        if (err){
            console.error('Errore inserimento immagine', err);
            return callback(err);
            }
            callback(null, this.image_path);
    });
}

//Funzione di ricerca disponibilità
const search =(checkin,checkout,nospiti,callback) => { 
    
    const Query = `
    SELECT r.*,i.image_path,d.prezzo
    FROM room r
    JOIN room_images i ON r.idcamera = i.room_id
    JOIN disponbilita d ON r.idcamera = d.idcamera 
    LEFT JOIN prenotazioni p ON r.idcamera = p.idcamera 
      AND (? < p.datachk_out AND ? > p.datachk_in)
    WHERE d.data_inizio <= ? 
      AND d.data_fine >= ? 
      AND r.guests >= ?  
      AND p.idcamera IS NULL;`;
    
    db.all(Query, [checkin, checkout, checkin, checkout, nospiti], (err, rows) => {
        if (err) {
            console.error('Errore nella query: ', err);
            callback(err, null); 
            return;
        }

        if (!rows || rows.length === 0) {
            console.log("Disponibilità esaurite!");
            callback(null, []);  // restituisco nessuna camera 
        } else {
           // const camereDisponibili = rows.map(row => row.idcamera);  // tramite map () estraggo gli id delle camere disponibili
         //   console.log("Camere disponibili:", camereDisponibili);
            callback(null, rows);  // restituisco le camere trovate --> devo restiturire rows
        }
    });
    
};
const search_reservations = (rcode, pcode, callback) => {
    const Query=
    `SELECT p.*,r.* 
    FROM prenotazioni p
    JOIN room r ON p.idcamera=r.idcamera
    WHERE p.idprenotazione = ? AND p.PIN = ?`;
    db.get(Query,[rcode,pcode],(err,rows)=> {
        if (err) {
            console.error('Errore nella query: ', err);
            callback(err, null); 
            return;
        }
        if(!rows || rows.lenght === 0){
            console.log("Nessuna prenotazione trovata!");
            callback(null,null);
        } else{
            callback(null,rows);
        }
    });
};

const getreservationbydate=(mese,anno,callback) =>{
    const Query = `
       SELECT p.*, r.idcamera, r.namecamera
        FROM prenotazioni p
        JOIN room r ON p.idcamera = r.idcamera
        WHERE 
        (strftime('%m', p.datachk_in) = ? AND strftime('%Y', p.datachk_in) = ?)
        OR 
        (strftime('%m', p.datachk_out) = ? AND strftime('%Y', p.datachk_out) = ?);`

    db.all(Query, [mese,anno,mese,anno] , (err,rows) => {
        if(err)
        {
            console.error('Errore nella query: ',err);
            callback(err,null); 
        }
        if(!rows || rows.length === 0)
        {
                console.log("Nessuna disponibilita' trovata");
                callback(null,[]);
        } else 
        {
                callback(null,rows);
        }
    });
};

const getCurrentReservations=(todayFormatted,callback) => {
    const Query = `
       SELECT p.*, r.idcamera, r.namecamera, u.*
        FROM prenotazioni p
        JOIN room r ON p.idcamera = r.idcamera
        JOIN Users u ON p.idutente = u.id
        WHERE 
        p.datachk_in <=? AND p.datachk_out>=? `;
    db.all(Query,[todayFormatted,todayFormatted], (err,rows) =>{
        if(err)
        {
            console.error('Errore nella query: ',err);
            callback(err,null);
        }
        if(!rows || rows.length === 0)
        {
            console.log("Attualmente non e' presente alcuna prenotazione");
            callback(null,[]);
        } else 
        {
            callback(null,rows);
        }
    });
}

const getCurrentReservationsbyUser=(todayFormatted,idutente,callback) => {
    const Query = `
       SELECT p.*, r.namecamera, u.*
        FROM prenotazioni p
        JOIN room r ON p.idcamera = r.idcamera
        JOIN Users u ON p.idutente = u.id
        WHERE 
        p.datachk_in <=? AND p.datachk_out>=? AND u.id = ? `;
    db.all(Query,[todayFormatted,todayFormatted,idutente], (err,rows) =>{
        if(err)
        {
            console.error('Errore nella query: ',err);
            callback(err,null);
        }
        if(!rows || rows.length === 0)
        {
            console.log("Attualmente non e' presente alcuna prenotazione");
            callback(null,[]);
        } else 
        {
            callback(null,rows);
        }
    });
}
const getUReservationByDate = (bookingcod,chkIn,chkOut,idUtente, callback)=>{
    const Query=`
    SELECT p.idprenotazione,p.datachk_in,p.datachk_out,p.pagato,r.namecamera,u.*
    FROM prenotazioni p
    JOIN room r ON p.idcamera = r.idcamera
    JOIN Users u ON p.idutente = u.id
    WHERE 
    (p.datachk_in <=? AND p.datachk_out>=? AND u.id=?)
    OR
    (p.idprenotazione = ? AND u.id=?)`;
    const params=[chkIn,chkOut,idUtente,bookingcod,idUtente];
    db.all(Query,params, (err,rows) =>{
        if(err)
        {
            console.error('Errore nella query: ',err);
            callback(err,null);
        }
        if(!rows || rows.length === 0)
        {
            console.log("Attualmente non e' presente alcuna prenotazione con i dati impostati");
            callback(null,[]);
        } else 
        {
            callback(null,rows);
        }
    });
}
const getAllRooms = (callback) =>
{
    const Query = 'SELECT r.*,i.image_path FROM room r JOIN room_images i ON r.idcamera = i.room_id ';
    db.all(Query,[ ] ,(err,rows) => {
        if(err)
        {
            console.error('Errore nella query ('+ Query + '):',err);
            return callback(err,null);
        }
        if(!rows || rows.length === 0)
        {
                console.log("Attualmente non e' presente alcuna prenotazione");
                return callback(null,[]);
        } else 
        {
                return callback(null,rows);
        }
    });
}

const deleteRooms = (idcamera, callback) => {
    const Query = "DELETE FROM room WHERE idcamera = ?";
    const Query2 = "DELETE FROM room_images WHERE room_id =?";
    db.run (Query2, [idcamera] ,(err) => {
        if(err)
        {
            console.log("Errore nella cancellazione delle immagini:",err);
            return callback(err);
        }
        db.run (Query,[idcamera],(err) => {
            if(err)
            {
                console.log("Errore nella cancellazione della camera:",err);
                return callback(err);
            }
            callback(null);
        });
    });
}
const insertAvaliability = (idcamera,begin_avaliability,end_avaliability,price,callback) => {
    const insertQuery = 'INSERT INTO disponbilita (idcamera,data_inizio,data_fine,prezzo) VALUES (?,?,?,?)';
    const params = [idcamera,begin_avaliability,end_avaliability,price];
    db.run(insertQuery, params, function (err){
        if (err){
        console.error('Errore inserimento camera', err);
        return callback(err);
        }
        return callback(null);
    });
}

const insertReservations = (idprenotazione,PIN,idcamera,price,nospiti,checkin,checkout,pagato,idutente,richieste,newDataC, callback) =>{
    const insertQuery = 'INSERT INTO prenotazioni (idprenotazione,PIN,idcamera,price,numero_ospiti,datachk_in,datachk_out,pagato,idutente,Richieste,data_cancellazione) VALUES (?,?,?,?,?,?,?,?,?,?,?)';
    const params = [idprenotazione,PIN,idcamera,price,nospiti,checkin,checkout,pagato,idutente,richieste,newDataC];
    db.run(insertQuery, params, function (err){
        if (err){
        console.error('Errore inserimento prenotazione', err);
        return callback(err);
        }
        //return callback(null);
    });
}
const insertService = (NomeServizio,OrarioApertura,Incipit,Descrizione,Costo, callback) =>{
    const insertQuery='INSERT INTO Services (NomeServizio,OrarioApertura,Incipit,Descrizione,Costo) VALUES (?,?,?,?,?)';
    const params=[NomeServizio,OrarioApertura,Incipit,Descrizione,Costo];
    db.run(insertQuery, params, function (err){
        if(err){
            console.error('Errore inserimento Servizio',err);
            return callback(err);
        }
        callback(null,this.lastID);
    });
};
/*
const insertroomImages = (idcamera,image_path,callback) => {
    const insertQuery = 'INSERT INTO room_images(room_id, image_path) VALUES (?,?)';
    const params = [idcamera,image_path];
    db.run(insertQuery, params, function(err){
        if (err){
            console.error('Errore inserimento immagine', err);
            return callback(err);
            }
            callback(null, this.image_path);
    });
}
*/
const insertServiceImages =(idservizio, image_path, callback) =>{
    const insertQuery= 'INSERT INTO Services_photo(id_servizio,nome_file) VALUES (?,?)';
    const params=[idservizio,image_path];
    db.run(insertQuery, params, function(err){
        if (err){
            console.error('Errore inserimento immagine', err);
            return callback(err);
            }
            callback(null);
    });
}
const checkAvaliabilty = (callback) =>{
    /*const query = `SELECT d.* , r.namecamera 
                   FROM disponbilita d JOIN room r ON d.idcamera=r.idcamera 
                   WHERE d.idcamera = ? AND r.namecamera = ?`;*/
    const query = `SELECT d.* , r.namecamera,i.image_path
                   FROM disponbilita d 
                   JOIN room r ON d.idcamera=r.idcamera
                   JOIN room_images i ON d.idcamera=i.room_id
                   ORDER BY d.data_inizio ASC`;
    db.all(query,(err,rows) => {
        if(err)
        {
            console.error('Errore nella query ('+ query + '):',err);
            return callback(err,null);
        }
        if(!rows || rows.length === 0)
        {
            console.log("Attualmente non e' presente alcuna disponibilità");
            return callback(null,[ ]);
        } 
        else 
        {
            return callback(null,rows);
        }
    });
}
const getServices = (callback) =>{
    const query=`SELECT * FROM Services`;
    db.all(query,[ ] ,(err,rows) => {
        if(err)
        {
            console.error('Errore nella query ('+ query + '):',err);
            return callback(err,null);
        }
        if(!rows || rows.length === 0)
        {
                console.log("Attualmente non e' presente alcun servizio");
                return callback(null,[]);
        } else 
        {
                return callback(null,rows);
        }
    });
}

const getImagesServices = (id,callback) =>{
    const query=`SELECT * 
                FROM Services_photo 
                WHERE id_servizio = ?`;
    db.all(query,id, (err,rows) =>{
        if(err)
        {
            console.error("Errore nella query:", err);
            callback(err,null);
        }
        if(!rows || rows.length === 0)
        {
            console.log("Attualmente non e' presente alcuna prenotazione");
            callback(null,[]);
        } else 
        {
            callback(null,rows);
        }
    });
}

const deleteOldBookings = (date,callback) =>{
    const query=`DELETE FROM prenotazioni WHERE data < ?`;
    db.run(query,[date],function(err){
        if (err) {
            console.error('Errore durante l\'eliminazione:', err.message);
            callback(err);
        } else {
            console.log(`Le prenotazioni più vecchi di 3 mesi sono state eliminate.`);
            callback(null);
        }
    });
}
module.exports = {verifyUser, registerUser, getUserById, insertroom,insertroomImages,insertServiceImages, search, getreservationbydate,getUReservationByDate,
                  getCurrentReservations,getAllRooms, deleteRooms, insertAvaliability, checkAvaliabilty, insertReservations, 
                  getCurrentReservationsbyUser,getServices,insertService,getImagesServices,search_reservations,deleteOldBookings};