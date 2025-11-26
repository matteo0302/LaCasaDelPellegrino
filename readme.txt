Il progetto è stato sviluppato da Matteo Jacopo Lingua (20050148) mediante npm da terminale Powershell e Visual Studio Code.
Ho scritto questa documentazione per poter eseguire il progetto sulla propria macchina.

Ho realizzato un video a partire da una presentazione powerpoint per spiegare al meglio le scelte progettuali
Link al video yt: https://youtu.be/hNivZJyMQ3w

INSTALLAZIONE AMBIENTE:

L' applicazione è stata eseguita su terminale linux (Ambiente Ubuntu) tramite ambiente WSL. Per installare l' ambiente Node.js è necessario eseguire le procedure sotto elencate:

1- Installazione wsl da terminale:
	1.1 Esegure il comando: wsl --install
	1.2 Riavviare la macchina
	1.3 Aprire il powershell e eseguire il comando: wsl

2- Installazione node.js da terminale:
	2.1 Usiamo nvm per l'installazione, quindi apriamo il terminale e eseguiamo:
	2.1.1
	curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
	2.1.2 Ricarico le variabili d' ambiente
	
	2.2 Installiamo la versione di Node.js v21.7.3 (la versione usata in produzione):
	nvm install 21.7.3
	2.2.1 Imposto la versione appena installata come predefinita
	nvm use 21.7.3
-------------------------------------------------------------------------
Ora che l' ambiente è pronto aprire da terminale la cartella Sito_Web_20050148 e se presente, eliminare la cartella  /node_modules.

Fatto ciò eseguire il comando: 
	npm init 
	npm install (per scaricare i moduli (/node_modules)

Ok, ora si può eseguire il progetto tramite il comando:
	node ./server.js
-------------------------------------------------------------------------

LOGIN:
Sono presenti due diversi tipi di utenti:

-Amministratore: utente creato direttamente dal db:
	username: admin@gmail.com
	pass: 1234

-Per gli utenti si può usare quello creato oppure crearne uno da zero:
	username: lingua.matteojacopo@gmail.com
	pass: 1234
	
	


	
	