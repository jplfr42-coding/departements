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
let ignoreClicJusqua = 0;   // pas de clic juste après un pincement
paths.forEach( function( path ){
    path.addEventListener("click", function(){
        if( Date.now() < ignoreClicJusqua ) return;
        setZoom(false);             // zoom de la carte : retour à x1 avant d'afficher les boites de résultat
        clicNum = depNum( path );   // n° du département
        clicName = depName( path ); // nom du département

        // si département cliqué <> département questionné
        if( clicNum != departNum )
            openDialFaux(); // erreur
        else 
            openDialComparaison();  // juste
    })
})

// ===== Zoom de la carte (smartphone) =====
// Bouton "Zoom" : carte à x4 dans son cadre. Pincement à 2 doigts : zoom de x1 à x12, centré sur les doigts.
// On fait défiler la carte au doigt pour trouver un petit département. Pendant le zoom le bouton disparait.
// Quand on touche un département, le zoom revient à x1 avant l'affichage des résultats.
// (la page elle-même n'est pas zoomable à 2 doigts sur smartphone : voir touch-action dans le CSS)
const ZOOM_MAX = 12;
const mapDiv = document.querySelector(".map__image");
const mapSvg = mapDiv.querySelector("svg");
const btnZoom = document.createElement("button");
btnZoom.id = "btnZoom";
btnZoom.type = "button";
btnZoom.textContent = "Zoom";
document.body.appendChild(btnZoom);
let zoomed = false;     // la carte est-elle zoomée ?
let zoomScale = 1;      // échelle actuelle (1 à ZOOM_MAX)
let pinch = null;       // données du pincement en cours

// zoom smartphone seulement (sur ordinateur, la mise en page est différente)
function modeSmartphone(){
    return window.matchMedia("(max-width: 1000px)").matches;
}

// applique l'échelle ; le point (fx, fy) de la carte (0 à 1) reste sous le point (px, py) du cadre
function applyZoom(scale, fx, fy, px, py){
    scale = Math.max(1, Math.min(ZOOM_MAX, scale));
    if(!zoomed){    // entrée en zoom : le cadre garde sa taille
        mapDiv.style.height = mapDiv.getBoundingClientRect().height + "px";
        mapDiv.classList.add("zoom");
        btnZoom.hidden = true;
        zoomed = true;
    }
    zoomScale = scale;
    mapSvg.style.width = (scale * 100) + "%";
    mapDiv.style.setProperty("--sw", Math.min(1, 1.6 / scale) + "px");  // trait plus fin quand on agrandit
    const r = mapSvg.getBoundingClientRect();
    mapDiv.scrollLeft = fx * r.width - px;
    mapDiv.scrollTop = fy * r.height - py;
}

// retour à x1
function setZoom(on){
    if(on){
        if(!zoomed && modeSmartphone())     // bouton : x4 centré sur la carte
            applyZoom(4, 0.5, 0.5, mapDiv.clientWidth / 2, mapDiv.clientHeight / 2);
        return;
    }
    if(!zoomed) return;
    mapDiv.classList.remove("zoom");
    mapDiv.style.height = "";
    mapDiv.style.removeProperty("--sw");
    mapSvg.style.width = "";
    mapDiv.scrollLeft = 0;
    mapDiv.scrollTop = 0;
    btnZoom.hidden = false;     // le bouton réapparait
    zoomed = false;
    zoomScale = 1;
}

btnZoom.addEventListener("click", function(){
    setZoom(true);
})

// pincement à 2 doigts sur la carte
function milieu(t){ return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; }
function ecart(t){ return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }

mapDiv.addEventListener("touchstart", function(e){
    if(e.touches.length !== 2 || !modeSmartphone()) return;
    const m = milieu(e.touches);
    const r = mapSvg.getBoundingClientRect();
    pinch = {   // point de la carte sous les doigts, écart et échelle de départ
        fx: (m.x - r.left) / r.width,
        fy: (m.y - r.top) / r.height,
        d0: ecart(e.touches),
        s0: zoomScale
    };
    ignoreClicJusqua = Date.now() + 500;
}, { passive: true });

mapDiv.addEventListener("touchmove", function(e){
    if(!pinch || e.touches.length !== 2) return;
    e.preventDefault();             // le navigateur ne fait pas son propre zoom / défilement
    const m = milieu(e.touches);
    const c = mapDiv.getBoundingClientRect();
    applyZoom(pinch.s0 * ecart(e.touches) / pinch.d0, pinch.fx, pinch.fy,
              m.x - c.left - mapDiv.clientLeft, m.y - c.top - mapDiv.clientTop);
    ignoreClicJusqua = Date.now() + 500;
}, { passive: false });

function finPinch(e){
    if(!pinch || e.touches.length >= 2) return;
    pinch = null;
    ignoreClicJusqua = Date.now() + 500;
    if(zoomed && zoomScale < 1.08)  // pincé jusqu'à x1 : on quitte le zoom
        setZoom(false);
}
mapDiv.addEventListener("touchend", finPinch);
mapDiv.addEventListener("touchcancel", finPinch);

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

    // révision : préfecture et sous-préfectures du département demandé
    let laSolution = laDiv.querySelector("#solution");
    if( !laSolution ){  // créé une seule fois, en dernière ligne du dialogue
        laSolution = document.createElement("p");
        laSolution.id = "solution";
        laDiv.appendChild(laSolution);
    }
    // la préfecture en premier dans une case rouge (comme dans la liste des résultats), puis les sous-préfectures triées
    const sousPrefs = tabPrefs.slice(1).filter( s => s !== "" ).sort( (a, b) => a.localeCompare(b, "fr") );
    laSolution.innerHTML = "À localiser : <b>"+ departNum +" - "+ departName +"</b>"
        + '<em class="pref">'+ tabPrefs[0] +'</em>';
    for( const s of sousPrefs )
        laSolution.innerHTML += "<em>"+ s +"</em>";

    dial.style.backgroundColor = "rgb(255, 0, 0, 0.5)";   // rouge transparent
    dial.style.display = "flex";    // on affiche
    ouvertLe = Date.now();

    // on referme en touchant l'écran, ou automatiquement au bout de 8 secondes
    dial.onclick = fermerDialFaux;
    clearTimeout(timeoutID);
    timeoutID = setTimeout( fermerDialFaux, 8000 );
}

let ouvertLe = 0;   // heure d'ouverture du dialogue rouge
function fermerDialFaux(){
    if( Date.now() - ouvertLe < 500 ) return;   // pas de fermeture par un double tap involontaire
    clearTimeout(timeoutID);
    document.querySelector("#dialFaux").style.display = "none";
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