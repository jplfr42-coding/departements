/*
    Départements (Fichier JavaScript)
    Jeu consistant à cocher les préfectures et sous-préfectures d'un département
    puis de localiser ce dernier sur la carte de France

    Lapalus Jean-Pierre © Février 2025
*/

// Tutoriel JavaScript : Carte interactive en SVG
// https://www.youtube.com/watch?v=UZs8l50gxjU

const paths = document.querySelectorAll("svg path");
const listPrefs = document.querySelector("#listPrefs").querySelectorAll("li");
const listResult = document.querySelector("#listResult").querySelectorAll("li");
const info = document.querySelector("pre");
const DEPMAX = paths.length;  // 96 paths (0 à 95)
// déclaration let car plus moderne que var
let tabPrefs = new Array(); // les préfectures du département courant
let departIdx;  // index des départements dans les paths
let departNum;  // n° du département questionné
let departName; // nom du département questionné
let clicNum;    // n° du département cliqué
let clicName;   // nom du département cliqué
let totalPoints = 0; // total des points
let pointsPossible = 0  // maximum de points que l'on puisse faire
let noNom = true;   // alterner nom ou n°
let finJeu = false; // true quand toutes réponses justes
let timeoutID;

tirerDep(); // début du jeu

//for(let i = 1; i < paths.length; i++)
//    paths[i].setAttribute('style', 'fill: green');

// tire au sort un index pour la question
function tirerDep(){
    departIdx = hasard(DEPMAX); // idx entre 0 et 95 soit 96 départements (1 à 95 +1 pour 2 Corses)
    departNum = depNum( paths[departIdx] );   // on extrait le numéro du département
    departName = depName( paths[departIdx] ); // on extrait le nom du département
    
    if(finJeu){ // dialogue de félicitations puis arrêt du jeu
        openDialFin();
    }else{  // la question ?
        document.querySelector("#listResult").querySelector("span").innerHTML = ((noNom) ?  departNum : departName);
        
        // les données récupérées sont en string séparées par des virgules
        // on les converti en array avec .split(', ')

        let msg = "";
        // tableau des préfectures du département courant
        tabPrefs = paths[departIdx].getAttribute("pref").split(', ');

        let allPrefs = "";
        // tableau des départements limitrophes du département courant
        const limits = paths[departIdx].getAttribute("limit").split(', ');  // 32, 31, 81, 46, 47 
        // liste en string des préfectures des départements limitrophes
        for(const i of limits) // attention i est une string, il faut la convertir en integer, sinon erreur si la chaine démarre par 0 comme "09"
            allPrefs += paths[ parseInt(i) ].getAttribute("pref") +", ";    // préfectures des départements limitrophes en string

        // tableau de toutes les ville des département limitrophes
        let lesVilles = allPrefs.split(', ');
        lesVilles.pop();    // on retire la dernière qui n'est que ', '
        shuffle(lesVilles);    // on remélange les villes

        // il nous faut 10 villes - les préfectures courantes
        const nbSuppr = 10 - tabPrefs.length;
        lesVilles.splice(nbSuppr, lesVilles.length-nbSuppr);    // on supprime la fin du tableau
        lesVilles = lesVilles.concat(tabPrefs); // on ajoute les préfectures courantes
        shuffle(lesVilles);    // on remélange les villes

        for( const [i, lalI] of Object.entries(listPrefs) ){
            lalI.innerHTML = lesVilles[i];
            listResult[i].innerHTML = "";
        }

        noNom = !noNom; // nom ou n°

        /* pas tès bon mélangeur
        // https://www.delftstack.com/fr/howto/javascript/shuffle-array-javascript/
        function shuffleArray(inputArray) {
            inputArray.sort(() => Math.random() - 0.5);
        }*/

        // suggestion ChatGPT
        function shuffle(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        }
    }

    // choisi un index
    // si l'index a déjà été questionner, on passe au suivant
    // si tout a été questionné, on arrête le jeu
    function hasard(max) {	// max exclu
        let vert = 0; // compteur si > DEPMAX = fin de jeu
        let idx = Math.floor(Math.random() * max);    // aléatoire
        // si le département est vert, on passe au suivant
        while( paths[idx].getAttribute('style', 'fill') === "fill: green" ){
            if(++vert >= DEPMAX){ // si 96, tout est vert
                finJeu = true;  // fin de jeu
                break;
            }
            if(++idx >= DEPMAX) // si l'index dépasse
                idx = 0;        // on le ramène à zéro
        }
        return idx;
    }
}

// gestion clic dans listPrefs = source
listPrefs.forEach( (clicLI, idx) => {
    clicLI.addEventListener("click", function(){
        // collection en array : on cherche 1ère <li> vide
        let resVide = Array.from(listResult).find( el => { if(el.innerHTML == "") return el; });    // resVide est une collection
        resVide.innerHTML = clicLI.innerHTML;  // on y copie la <li> cliquée
        clicLI.innerHTML = "";                 // la <li> cliquée est vidée
        // la gestion de la liste <li> se fait toute seule
    })
})

// gestion clic dans listResult = destination
listResult.forEach( (clicLI, idx) => {
    clicLI.addEventListener("click", function(){
        let i = 0;
        while( listPrefs[i].innerHTML !== "" )      // on cherche la 1ère <li> vide dans destination
            i++;
        listPrefs[i].innerHTML = clicLI.innerHTML;  // on y copie la <li> cliquée soit lesLI2[idx].innerHTML
        clicLI.innerHTML = "";                   // la <li> cliquée est vide
        // idx = index de la <li> cliquée donc vide
        while( idx < listResult.length-1 )  // on copie la suite des <li>
        listResult[idx].innerHTML = listResult[1+idx++].innerHTML;
        listResult[idx].innerHTML = "";   // la dernière est vidée
    })
})


// gestion du clic sur la carte
// paths = tous les départements
// path = le département cliqué
paths.forEach( function( path ){
    path.addEventListener("click", function(){
        setZoom(false);             // on ramène le zoom à 1 avant d'afficher les boites de résultat
        clicNum = depNum( path );   // n° du département
        clicName = depName( path ); // nom du département

        // si département cliqué <> département questionné
        if( clicNum != departNum )
            openDialFaux(); // erreur
        else 
            openDialComparaison();  // juste
    })
})

// ===== Bouton zoom x4 (smartphone) =====
// Zoom : la carte passe à 4 fois sa taille dans son cadre, on la fait défiler au doigt
// pour trouver un petit département. Le bouton disparait pendant le zoom ;
// le zoom revient à x1 quand on touche un département, avant l'affichage des résultats.
// Le bouton n'est visible que sur smartphone (CSS).
const mapDiv = document.querySelector(".map__image");
const btnZoom = document.createElement("button");
btnZoom.id = "btnZoom";
btnZoom.type = "button";
btnZoom.textContent = "Zoom ×4";
document.body.appendChild(btnZoom);
let zoomed = false;

function setZoom(on){
    if(on === zoomed) return;       // rien à faire
    if(on){
        mapDiv.style.height = mapDiv.getBoundingClientRect().height + "px"; // le cadre garde sa taille
        mapDiv.classList.add("zoom");
        // on centre le zoom sur le milieu de la carte
        mapDiv.scrollLeft = (mapDiv.scrollWidth - mapDiv.clientWidth) / 2;
        mapDiv.scrollTop = (mapDiv.scrollHeight - mapDiv.clientHeight) / 2;
        btnZoom.hidden = true;      // plus de bouton pendant le zoom : on se déplace puis on touche un département
    }else{
        mapDiv.classList.remove("zoom");
        mapDiv.style.height = "";
        btnZoom.hidden = false;     // le bouton réapparait au retour à x1
    }
    zoomed = on;
}
btnZoom.addEventListener("click", function(){
    setZoom(true);                  // zoom x4 ; le retour à x1 se fait au clic sur un département
})

// 01-Ain
function depName(leDep){    // extraction du nom
    return leDep.id.substring(3);   // à partir du 4e caractère
}
function depNum(leDep){    // extraction du n°
    return leDep.id.substring(0, 2);   // les 2 premiers caractères
}

// affiche le dialogue
function openDialFaux() {
    let dial = document.querySelector("#dialFaux");
    let laDiv = dial.querySelector("div");
    let lesSpan = laDiv.querySelectorAll("span");

    lesSpan[0].innerHTML = clicNum +" : "+ clicName;
    totalPoints -= 3;   // Mauvaise localisation -3 points
    lesSpan[1].innerHTML = totalPoints;
    dial.style.backgroundColor = "rgb(255, 0, 0, 0.5)";   // rouge transparent
    dial.style.display = "flex";    // on affiche

    // pendant un certain temps
    timeoutID = setTimeout(
        function(){
            dial.style.display = "none";    // puis on efface
        },3000
    )
}

// affiche dialogue de fin
function openDialFin(){
    setTimeout(
        function(){
            clearTimeout(timeoutID);    // plus de timeout, on affiche définitivement
            let dial = document.querySelector("#dialFin");
            let laP = dial.querySelector("p");

            dial.style.backgroundColor = "rgb(255, 255, 0, 0.5)";   // jaune transparent
            laP.innerHTML = "Bravo ! vous savez où situer<br>les départements français.<br>Fin de la partie.<br><br>Total : " + totalPoints + " points / "+ pointsPossible +" possibles.";
            dial.style.display = "flex";
        },1000
    )
}

// affiche dialogue comparaison des résultats
function openDialComparaison(){
    let comparaison = document.querySelector("#comparaison");
    let leBtn = comparaison.querySelector("button");
    let divRes = comparaison.querySelector("div").querySelector("#res");
    let divPref = comparaison.querySelector("div").querySelector("#pref");
    let divPoints = comparaison.querySelector("div").querySelector("#points");
    let leTotal = comparaison.querySelector("div").querySelector("#total");
    let possible = 3;   // +3 points pour bonne localisation
    comparaison.querySelector("div").querySelector("span").innerHTML = departNum +" - "+ departName;

    // on copie les sous-préfectures courantes en array sauf le 1er qui est la préfecture
    let arrayPrefs = new Array;
    for( let ip = 1; ip < tabPrefs.length; ip++ ){
        let str = tabPrefs[ip];
        if(str !== "")
            arrayPrefs[ip-1] = str;
    }
    arrayPrefs.sort();                  // tri alpha des sous-préfectures
    arrayPrefs.unshift( tabPrefs[0] );  // ajout en 1ère ligne de la préfecture
    possible += arrayPrefs.length +1;   // nb de prefs et sous-prefs (+1 pour la préfecture)

    // gestion des résultats
    // 0 copie préfecture
    // recherche des sous-préfectures et alignement / arrayPrefs
    // si manquante alors message - absent -
    // puis copier en fin de tableau les autres villes proposées
    let arrayResult = new Array;
    arrayResult.push(listResult[0].innerHTML);      // la préfecture
    for( let ip = 1; ip < arrayPrefs.length; ip++ ){// on parcourt les prefs triées
        let trouvé = false;
        let laPref = arrayPrefs[ip];
        for( let ir = 1; ir < listResult.length; ir++){ // on parcourt les <li> résultats
            let leRes = listResult[ir].innerHTML;   // un résultat
            if( laPref === leRes ){
                arrayResult[ip] = leRes;            // trouvé = stock au même niveau que arrayPrefs
                trouvé = true;
                break;                              // on a trouvé, ip suivant
            }
        }
        if(!trouvé)                                 // ville non trouvée
            arrayResult[ip] = "--- absent ---";
    }

    // on fini de copier les autres résultats
    for( let lRes of listResult ){              // on parcourt les <li> result
        let trouvé = false;
        let res = lRes.innerHTML;
        let ir = 0
        for( ; ir < arrayResult.length; ir++ ){ // on parcourt le tableau result
            if( arrayResult[ir] === res ){
                trouvé = true;
                break;                          // on a trouvé, <li>> suivant
            }
        }
        if(res !== "")  // on nélimine les res vides
            if(!trouvé) // n'est pas sous-pref
                arrayResult.push(res);   // stock en fin de tableau
    }

    // chaque ligne est dans un <span> avec son n° de ligne (style="grid-row")
    // ordinateur : sans effet, les <br> font le saut de ligne
    // smartphone : les 3 colonnes deviennent une grille, les lignes restent alignées même si un nom passe sur 2 lignes
    divPref.innerHTML = "";                     // on affiche
    arrayPrefs.forEach( (el, i) => {
        divPref.innerHTML += '<span style="grid-row:'+ (i+2) +'">'+ el +'</span><br>';
    });

    divRes.innerHTML = "";
    arrayResult.forEach( (el, i) => {
        divRes.innerHTML += '<span style="grid-row:'+ (i+2) +'">'+ el +'</span><br>';
    });

    // calcul des points
    let str = "";
    let point = 3;   // +3 points pour bonne localisation

    if( arrayPrefs[0] === arrayResult[0] ){ // préfectures
        point += 2;
        str += "+2 points<br>";
    }else{
        point -= 2;
        str += "-2 points<br>";
    }
    let ip = 1  // on saute la pref
    for( ; ip < arrayPrefs.length; ip++ ){  // on passe aux sous-préfectures
        if( arrayPrefs[ip] === arrayResult[ip] ){
            point += 1;
            str += "+1 points<br>";
        }else{
            point -= 1;
            str += "-1 points<br>";
        }
    }
    for( let ir = ip; ir < arrayResult.length; ir++ ){  // autres villes
        point -= 1;
        str += "-1 points<br>";
    }

    divPoints.innerHTML = "";
    str.split("<br>").filter( l => l !== "" ).forEach( (l, i) => {
        divPoints.innerHTML += '<span style="grid-row:'+ (i+2) +'">'+ l +'</span><br>';
    });
    if(point === possible)
        paths[ departIdx ].setAttribute('style', 'fill: green');    // il faut modifier le style dans les CSS
    totalPoints += point;
    pointsPossible += possible;
 
    str = ((point>0) ? "+ " : "") + point + ((point>1 || point<-1) ? " points" : " point")+ " dont 3 points de localisation.<br>Total : " + totalPoints + " points / "+ pointsPossible +" possibles.";
    leTotal.innerHTML = str;

    comparaison.style.display = "flex";

    leBtn.addEventListener('click', function(ev){
        comparaison.style.display = "none";    // on ferme
        tirerDep(); // département suivant
    })
}
// 742 / 767
// 755 / 770
// 762 / 789
// 745 / 762
// 736 / 756