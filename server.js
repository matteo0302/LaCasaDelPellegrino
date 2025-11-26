"use strict";

const express = require('express');
const schedule = require('node-schedule'); //Schedulamento processi deamon
const multer = require('multer');
const path = require('path');
const session = require('express-session');
const nodemailer=require('nodemailer');
const app = express();
app.use(session({
    secret: 'noamfuvkasopewk',  
    resave: false,                 // Evita di risalvare la sessione 
    saveUninitialized: false,      // Non creare una sessione finché non viene memorizzato qualcosa
    cookie: { 
        secure:false
    }      
}));
const bcrypt = require('bcrypt');
const morgan = require('morgan');
// Importa il router dal file 'page.js' nella cartella 'routes'
const rootRoutes = require('./routes/page');
const db = require('./db'); 
const passport= require('passport');
const { availableParallelism } = require('os');
const { Console } = require('console');
const LocalStrategy = require('passport-local').Strategy;


// Indica a Express di servire i file statici (CSS, immagini, ecc.)
app.use(express.static(path.join(__dirname, 'public')));
// Usa il router definito in 'page.js' per la root
app.use('/', rootRoutes);


app.use(morgan('tiny'));

//parte per file ejs
app.set('view engine','ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json()); //per accettare in input le richieste JSON


app.use(express.urlencoded({ extended: true }));

// Avvia il server e mettilo in ascolto sulla porta 3000



// Configura express-session prima di passport.session()

//Configuro Nodemailer
var transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: "373e7465aed422",
    pass: "8d27bf505ff3dc"
  },
    connectionTimeout: 6000,
    /*Log disabilitati usati per il debug*/ 
    //logger: true, // Abilita log
   // debug: true,  // Abilita debug*/ 
});

function checkAuthenticationForBooking(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    req.session.returnTo = req.originalUrl;
    console.log("URL di ritorno salvato:", req.session.returnTo);
    
    // Forza il flush della sessione prima del reindirizzamento
    req.session.save(() => {
        res.redirect('/login');
    });
}
//libreria passport che mi gestisce la parte di autenticazione del sistema
app.use(passport.initialize());
app.use(passport.session());



passport.use(new LocalStrategy(
    (username, password, done) => {
        db.verifyUser(username, (err,user) => {
            if(err)
                 return done(err);
            if(!user) 
                return done(null, false, {message: 'Credenziali errate'});

            bcrypt.compare(password,user.rpassword,(err,result) => {
                if(err) 
                    return done(err);
                if(!result) 
                    return done(null,false, {message: 'Credenziali errate'});
                console.log('Login riuscito per utente:',user.Username);
                return done(null,user);
             });
        });
    }
));


passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser((id, done) => {
    db.getUserById(id, (err, user) => {
      done(err, user);
    });
  });

//Configurazione di multer per salvare le immagini in una cartella apposita del progetto
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({storage:storage});





app.post('/api/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) { 
            return res.status(500).json({ message: 'Errore del server' });
        }
        if (!user) { 
            return res.status(401).json({ message: 'Credenziali non valide' });
        }

        // Salva `returnTo` in una variabile locale prima di `req.logIn`
        const redirectUrl = req.session.returnTo || '/reservedarea';

        req.logIn(user, (err) => {
            if (err) { 
                return res.status(500).json({ message: 'Errore durante il login' }); 
            }

            // Dopo il login, rimuovi `returnTo` e fai il redirect
            req.session.returnTo = null;
            req.session.save(() => {
                return res.json({ redirectTo: redirectUrl });  // Usa la variabile `redirectUrl` per evitare conflitti
            });
        });
    })(req, res, next);
});
app.get('/reservedarea', (req, res) => {
    console.log('Stato autenticazione: ',req.isAuthenticated());
    //console.log('Utente attualmente autenticato:', req.user);
    const mese = req.query.mese;
    const anno = req.query.anno;
    const today = new Date();

    const todayFormatted= today.toISOString().split('T')[0];
    console.log(todayFormatted);
    console.log('Parametri ricevuti:',{mese,anno});
    if (req.user.Privileges === 1) {
        
        if(!mese || !anno)//caricamento vista di default
        {
            db.getCurrentReservations(todayFormatted, (err, reservations) => {
                if (err) {
                    console.error('Errore nel recupero delle prenotazioni:', err);
                    return res.status(500).send('Errore del server');
                }
                console.log('Prenotazioni attive alla data odierna:', reservations);
                db.getAllRooms ((err, rooms) => { 
                    if(err)
                    {
                        console.error('Errore nel recupero delle camere:', err);
                        return res.status(500).send('Errore del server'); 
                    }
                    console.log('Camere recuperate:', rooms);
                    db.checkAvaliabilty ((err,avaliability) => {
                        if(err)
                        {
                            console.error('Errore nel recupero delle disponibilità delle camere:', err);
                            return res.status(500).send('Errore del server'); 
                        }
                        db.getServices((err,services) => {
                            if(err)
                            {
                                console.error('Errore nel recupero dei servizi',err);
                                return res.status(500).send('Errore del server'); 
                            }
                            console.log('Disponibilita recuperate: ', avaliability);
                            res.render('admin-area', { 
                            user: req.user, 
                            prenotazioni: reservations, 
                            isCurrent: true, 
                            camere:rooms,
                            disponibilita:avaliability,
                            servizi:services
                        });
                        });
                    });
                   
                });
            });
        }
        else
        {
        db.getreservationbydate(mese, anno, (err, reservations) => {
            if(err)
            {
                console.err('Errore nel recupero delle prenotazioni:', err);
                return res.status(500).send('Errore del server');
            }
            db.getAllRooms ((err, rooms) => { 
                if(err)
                {
                    console.error('Errore nel recupero delle camere:', err);
                    return res.status(500).send('Errore del server'); 
                }
                console.log('Camere recuperate:', rooms);
                db.checkAvaliabilty ((err,avaliability) => {
                    if(err)
                    {
                        console.error('Errore nel recupero delle disponibilità delle camere:', err);
                        return res.status(500).send('Errore del server'); 
                    }
                    console.log('Disponibilita recuperate: ', avaliability);
                    res.render('admin-area', { 
                        user: req.user, 
                        prenotazioni: reservations, 
                        isCurrent: false, 
                        camere:rooms,
                        disponibilita:avaliability
                    });
                });
               
            });
        });
        } 
    } else {
        const UserId = req.user.id;
        req.session.UserId=UserId;
        db.getCurrentReservationsbyUser(todayFormatted,UserId, (err, reservations) =>
        {
            if(err)
            {
                  console.err('Errore nel recupero delle prenotazioni dell utente :', err);
                  return res.status(500).send('Errore del server');
            }
            res.render('user-area', {user: req.user, prenotazioni:reservations});
        });  

    }
});
//PARTE RICERCA BY USER AREA
app.post('/api/searchReservationsUser',(req,res) =>{
    const {codicePrenotazione,checkIn,checkOut} = req.body;
    //Verifica che l'utente sia autenticato
    if (!req.session.UserId) {
        return res.status(401).send('Errore: Utente non autenticato');
    }
    db.getUReservationByDate(codicePrenotazione,checkIn,checkOut,req.session.UserId, (err,reservations)=>
    {
        if(err)
        {
            console.error('Errore nel recupero delle prenotazioni dell\' utente:',err);
            return res.status(500).send('Errore del server');
        }
       res.render('partials/reservations-list',{prenotazioni: reservations});
    });
});
app.post('/logout', (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      req.session.destroy((err) => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.redirect('/login');
      });
    });
  });
app.post('/api/register', (req, res) => {
    //console.log('Ricevuta richiesta di registrazione', req.body);

    const { surname, name, residence, rusername, rpassword } = req.body;

    // Controlla se la password è presente
    if (!rpassword) {
        console.error('Password mancante');
        return res.status(400).send('La password è obbligatoria');
    }

    // Verifica se lo username esiste già nel database
    db.verifyUser(rusername, (err, user) => {
        if (err) {
            console.error('Errore del server', err);
            return res.status(500).send('Errore del server');
        }

        if (user) {
            //console.log('Username già in uso:', rusername);
            return res.status(400).send('Username già in uso');
        }
        
        // Se lo username non esiste, procedi con la registrazione
        db.registerUser(surname, name, residence, rusername, rpassword, (err, userId) => {
            if (err) {
                console.error('Errore durante la registrazione', err);
                return res.status(500).send('Errore durante la registrazione');  // Assicurati che non ci siano altre risposte dopo
            }

            // Utente registrato con successo
            console.log('Utente registrato con successo, ID:', this.lastID);
            return res.redirect('/login');  // Questo blocco viene eseguito solo se non ci sono errori
        });
        
    });
});




//PARTE IMPLEMENTAZIONE QUERY

app.get('/api/search', (req, res) => {
    console.log('Contenuto della richiesta:', req.query);
    
    const { checkin, checkout, nospiti } = req.query;
    const inizio = new Date(checkin);
    const fine = new Date(checkout);
    const diffTime = fine - inizio;
    const numeroNotti = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Conversione in giorni

    db.search(checkin, checkout, nospiti, (err, camereDisponibili) => {
        if (err) {
            return res.status(500).send('Errore nella ricerca');
        }
        /*if (camereDisponibili.length === 0) {
            return res.render('no-rooms', { message: 'Nessuna camera trovata per le disponibilità' });
        }*/
        
        // Calcola il prezzo totale per ogni camera disponibile
        camereDisponibili = camereDisponibili.map(camera => {
            const prezzoTotale = numeroNotti * camera.prezzo;
            return { ...camera, prezzoTotale, numeroNotti }; 
        });

        console.log('Renderizzo la pagina....');
        console.log("Camere disponibili:", camereDisponibili);

        res.render('available-rooms', { camere: camereDisponibili,checkin,checkout,nospiti });
    });
});
app.get('/api/search_reservation',(req,res) => {
    const{code, pcode}=req.query;
    console.log(req.query);
    db.search_reservations(code,pcode,(err,prenotazione) =>{
        if (err) {
            return res.status(500).send('Errore nella ricerca');
        }
        if (!prenotazione || prenotazione.length === 0) {
            console.log('Nessuna prenotazione trovata.');
            return res.status(404).send('Nessuna prenotazione trovata');
        }
        console.log("Prenotazione:",prenotazione);
        res.render('reservation', {prenotazione: prenotazione});
    });
});


//QUERY AMMINISTRATORE
app.post('/api/upload-room', upload.array('images',8), (req, res) => {
    const {idcamera,namecamera,description,services,guests} = req.body;
    console.log("Formato della richesta: ",req.body);
    console.log("Files caricati: ",req.files);
    db.insertroom(idcamera,namecamera,description,services,guests, (err) => {
        if(err){
            console.error('Errore durante l\'inserimento della camera:', err.message);
            return res.status(500).send('Errore durante l\'inserimento della camera');
        }
        const imageInsertions = req.files.map(file => {
            return new Promise((resolve, reject) => {
                const imagePath = `/uploads/${file.filename}`;
                db.insertroomImages(idcamera, imagePath, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });

        Promise.all(imageInsertions)
            .then(() => {
                res.status(201).send('Camera e immagini aggiunte con successo');
            })
            .catch(err => {
                console.error('Errore durante l\'inserimento delle immagini:', err.message);
                res.status(500).send('Errore durante l\'inserimento delle immagini');
            });
    });
});

app.post('/api/upload-service', upload.array('images', 8), (req, res) => {
    const { NomeServizio, OrarioApertura, Incipit, Descrizione, Costo } = req.body;
    // Inserimento del servizio
    db.insertService(NomeServizio, OrarioApertura, Incipit, Descrizione, Costo, (err,servizioId) => {
        if (err) {
            console.error('Errore durante l\'inserimento dei servizi:', err.message);
            return res.status(500).send('Errore durante l\'inserimento dei servizi');
        }
        
        // Inserimento delle immagini
        const imageInsertions = req.files.map(file => {
            return new Promise((resolve, reject) => {
                const imagePath = `/uploads/${file.filename}`;
                db.insertServiceImages(servizioId, imagePath, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });

        // Per attendere che tutte le immagini siano inserite
        Promise.all(imageInsertions)
            .then(() => {
                res.status(201).send('Servizio e immagini aggiunti con successo');
            })
            .catch(err => {
                console.error('Errore durante l\'inserimento delle immagini:', err.message);
                res.status(500).send('Errore durante l\'inserimento delle immagini');
            });
    });
});


//rendo disponibile la cartella degli uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.delete('/deleteCamera/:idcamera',(req, res) => {
    const idcamera = req.params.idcamera;

    db.deleteRooms(idcamera, (err) => {
        if(err){
            return res.status(500).json({error:'Errore nella cancellazione della camera: ',idcamera});
        }
        res.setHeader('Content-Type', 'application/json'); 
        return res.status(200).send(JSON.stringify({ message: "Camera eliminata con successo." }));
    });
});


app.post('/api/upload-avaliability',(req,res) =>{
    const {idcamera,begin_avaliability,end_avaliability,price} = req.body;
    console.log("Formato della richiesta: ",req.body);
    db.insertAvaliability(idcamera,begin_avaliability,end_avaliability,price, (err) => {
        if(err)
        {
            console.error('Errore durante l\'inserimento della disponibilita:', err.message);
            return res.status(500).send('Errore durante l\'inserimento della disponibilita');
        }    
    });
});

app.get('/prenota', checkAuthenticationForBooking, (req, res) => {
    const { cameraName, guests, prezzoTotale, numeroNotti, idcamera,checkin, checkout, nospiti } = req.query;

    console.log('Prenotazione ricevuta:', {
        cameraName,
        guests,
        prezzoTotale,
        numeroNotti,
        idcamera,
        checkin,
        checkout,
        nospiti
    });

    res.render('prenota', {
        user: req.user,
        cameraName,
        guests,
        prezzoTotale,
        numeroNotti,
        idcamera,
        checkin,
        checkout,
        nospiti
    });
});




function generateBookingId() {
    const prefix = "AF";
    const number = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return prefix + number;
}

function generatePin() {
    return Math.floor(1000 + Math.random() * 9000); // Genera un numero di 4 cifre
}
function checkcreditcard(card_number,expiryDate,cvv)
{
     if(!card_number && !expiryDate && !cvv)
        return 0;
     else
         return 1;
}

app.post('/prenotazione', checkAuthenticationForBooking, async (req,res) => {
    const {checkin, checkout, nospiti, price, idcamera, name, surname, residence,require,card_number,expiryDate,cvv} = req.body;
   /* if (!validateCardInfo(card_number, expiryDate, cvv)) {
        return res.status(400).json({ error: "Dati della carta non validi" });
    }*/
    const UserId= req.user.id;
    console.log(UserId);
    const bookingId = generateBookingId();
    const pin = generatePin();
    const UserEmail = req.user.Username;
    console.log(UserEmail);
    //calcolo termini cancellazione
    const datacheckin= new Date(checkin);
    const dataC= new Date(datacheckin.getTime() - 7 * 24 * 60 * 60 * 1000);
    const newdataC= [
        dataC.getDate().toString().padStart(2, '0'), // gg
        (dataC.getMonth() + 1).toString().padStart(2, '0'), // mm
        dataC.getFullYear(), // aaaa
      ].join('-');
    //fine calcolo termini cancellazione
    const pagato=checkcreditcard(card_number,expiryDate,cvv);
    db.insertReservations(bookingId,pin,idcamera,price,nospiti,checkin,checkout,pagato,UserId, require ,newdataC, (err) => {
        if(err)
        {
            console.error('Errore durante l\'inserimento della disponibilita:', err.message);
            return res.status(500).send('Errore durante l\'inserimento della disponibilita');
        }    
    });
    db.search_reservations(bookingId,pin,async (err,reservations) => {
        if(err)
        {
            console.error('Errore nel recupero delle prenotazioni: ',err);
            return res.status(500).send('Errore del server');
        }
        console.log('Prenotazioni trovate:', reservations);
        try{
            const mailOptions = {
                from: `no-reply@tuaapp.com`, // Email mittente deve corrispondere a quella configurata nell' account SMTP
                to: UserEmail, // Email destinatario
                subject: `Nuovo messaggio da ${name}`, // Oggetto email
                html: `
                Ecco i dati della tua prenotazione:<br><br>
                <strong>Codice Prenotazione: </strong>${bookingId}<br>
                <strong>PIN: </strong>${pin}<br>`,
            };
        await transporter.sendMail(mailOptions);
        res.render('booked-successful', {user:req.user,newdataC,prenotazione:reservations});
        }catch (error) {
            console.error('Errore durante l\'invio dell\'email:', error);
            res.status(500).json({ message: 'Errore durante l\'invio dell\'email.' });
        }
    }); 
    
});




app.get('/camere', (req,res) => {
    db.getAllRooms ((err, rooms) => { 
        if(err)
        {
            console.error('Errore nel recupero delle camere:', err);
            return res.status(500).send('Errore del server'); 
        }
        console.log('Camere recuperate:', rooms);
        res.render('lecamere',{camere:rooms});
    });
});
app.post('/api/contact',async (req,res)=>{
    const{name,surname,email,telephone,message}=req.body;
    console.log("Dati ricevuti:",req.body);
    try {
        // Configura il contenuto dell'email
        const mailOptions = {
            from: `no-reply@tuaapp.com`, // Email mittente deve corrispondere a quella configurata nell' account SMTP
            to: `destinatario@example.com`, // Email destinatario
            subject: `Nuovo messaggio da ${name}`, // Oggetto email
            html: `
            Hai ricevuto una nuova richiesta:<br><br>
            <strong>Anagrafica</strong><br>
            Nome: <strong>${name}</strong> <br> Cognome: <strong>${surname}</strong><br><br>
            <strong>Contatti</strong><br>
            Email: <strong>${email}</strong> <br> NTelefono: <strong>${telephone}</strong><br><br>
            <strong>Messaggio:</strong><br>
            ${message}`,
        };

        // Invia l'email
        await transporter.sendMail(mailOptions);

        res.status(200).json({ message: 'Email inviata con successo!' });
    } catch (error) {
        console.error('Errore durante l\'invio dell\'email:', error);
        res.status(500).json({ message: 'Errore durante l\'invio dell\'email.' });
    }
});
app.get('/servizi', (req, res) => {
    db.getServices((err, services) => {
        if (err) {
            console.error('Errore nel recupero dei servizi');
            return res.status(500).send("Errore interno del server");
        }

        if (services.length === 0) {
            console.log("Nessun servizio disponibile");
            return res.render('servizi', { servizi: [], immagini: [] });
        }

        // Per ogni servizio recuperiamo le immagini
        const servicesWithImagesPromises = services.map(service => {
            return new Promise((resolve, reject) => {
                db.getImagesServices(service.IDServizio, (err, images) => {
                    if (err) {
                        return reject(err);
                    }
                    resolve({ service, images });
                });
            });
        });

        Promise.all(servicesWithImagesPromises)
            .then(results => {
                const servicesWithImages = results.map(result => {
                    return {
                        service: result.service,
                        images: result.images
                    };
                });
                console.log('Servizi e immagini recuperati:', servicesWithImages);
                res.render('servizi', { servizi: servicesWithImages });
            })
            .catch(error => {
                console.error('Errore nel recupero delle immagini per i servizi:', error);
                res.status(500).send("Errore interno del server");
            });
    });
});
function eliminaPrenotazioniAntecedenti(){
    const oggi=new Date();
    oggi.setMonth(oggi.getMonth() - 3);
    const dataTreMesiFa = oggi.toISOString().split('T')[0];
    db.deleteOldBookings(dataTreMesiFa ,(err,result) => {
        if(err)
        {
            console.error("Errore nell' eliminazione delle prenotazioni: ",err);
        }
    });
}
//Il processo avviene tutti i giorni alle ore 00:00
schedule.scheduleJob('0 0 * * *', () => {
    console.log('Avvio eliminazione prenotazioni obsolete di più di 3 mesi...');
    eliminaPrenotazioniAntecedenti();
});
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server avviato e in ascolto su http://localhost:${PORT}`);
});