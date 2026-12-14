// Fonction permettant d'adapter la hauteur des textareas
function autoResizeTextarea(textarea) {
	textarea.style.height = 'auto';
	textarea.style.height = textarea.scrollHeight + 'px';
}

// Fonction permettant le scrolling simultané entre textarea et pre dans les zones de code python
function syncScroll(textarea) {
	const pre = textarea.previousElementSibling;
    pre.scrollTop = textarea.scrollTop;
    pre.scrollLeft = textarea.scrollLeft;
}

// Fonction permettant d'afficher une barre de boutons sur une textarea
function addBtnBar(textareaId) {
	// éviter de recréer la barre si elle existe déjà
	if (document.getElementById('editionBar')) return;

	let btnbar = '<div id="editionBar">\n';
	const btns = ['bold', 'important', 'sup', 'sub', 'p', 'code', 'python', 'tag'];

	btns.forEach((btn) => {
		btnbar += `
			<button
				type="button"
				class="add_tag"
				onmousedown="event.preventDefault();"
				onclick="add_tag('${btn}', '${textareaId}');"
			>${btn}</button>\n`;
	});

	btnbar += '</div>\n';

	document.getElementById(textareaId).insertAdjacentHTML('beforebegin', btnbar);
}

// Fonction bouton permettant d'insérer des balises autour d'une zone sélectionnée
function add_tag(tag_choice, textAreaId) {
	let opentag, closetag;
	switch (tag_choice) {
		case 'bold':
			opentag = '<b>', closetag = '</b>'; break;
		case 'important':
			opentag = '<span class="important">', closetag = '</span>'; break;
		case 'sup':
			opentag = '<sup>', closetag = '</sup>'; break;
		case 'sub':
			opentag = '<sub>', closetag = '</sub>'; break;
		case 'p':
			opentag = '<p>', closetag = '</p>'; break;
		case 'code':
			opentag = '<code>', closetag = '</code>'; break;
		case 'python':
			opentag = '<pre class="language-python"><div class="code-logo"><img src="/img/logo_python.png" alt="logo python" title="Python"></div><code class="Python block">', closetag = '</code></pre>'; break;
		case 'tag':
			opentag = '&lt;', closetag = '&gt;'; break;
		default:
			opentag = '', closetag = ''; break;
	}
	// Obtain the object reference for the <textarea>
    var txtarea = document.getElementById(textAreaId);
	// Get the full text of the textarea
	var val = txtarea.value;
    // Obtain the index of the first selected character
    var start = txtarea.selectionStart;
    // Obtain the index of the last selected character
    var finish = txtarea.selectionEnd;
	if (start != finish) {
		// Correct last blank spaces in selection
		while (val[finish-1] == ' ') { finish = finish - 1; }
		// Modify selected text with tags
		txtarea.value = val.slice(0, start) + opentag + val.slice(start, finish) + closetag + val.slice(finish);
	}
	txtarea.focus();
	freeSave();
}

// Fonction permettant d'afficher/masquer les boutons de modification d'item dans la console de modification
// @param: show BOOL True pour afficher False pour masquer
function toggle_modif_buttons(it_ID, show) {
	let e = document.getElementById('item' + it_ID.toString());
	if (show) {
		e.getElementsByClassName('move_item')[0].removeAttribute('hidden');
		e.getElementsByClassName('delete_item')[0].removeAttribute('hidden');
		document.getElementById('New' +  it_ID.toString()).removeAttribute('hidden');
		e.classList.add('focus');
	} else {
		e.getElementsByClassName('move_item')[0].setAttribute('hidden', '');
		e.getElementsByClassName('delete_item')[0].setAttribute('hidden', '');
		document.getElementById('New' +  it_ID.toString()).setAttribute('hidden', '');
		e.classList.remove('focus');
	}
}

// Fonction permettant de libérer le contrôle des user pour la console de résultats python
function toggle_st_progress() {
	// Libération de la liste de niveaux de progression
	document.getElementById('st_progress').removeAttribute('disabled');
	// On cache tous les groupes d'activités
	let optgroups = document.getElementById('st_progress').getElementsByTagName('optgroup');
	for (o of optgroups) { o.setAttribute('hidden', 'hidden'); }
	// On affiche le groupe sélectionné
	let choice = document.getElementById('ac_ID').value;
	document.getElementById('ac'+choice).removeAttribute('hidden');
}

// Fonction permettant de libérer le contrôle d'activité pour le verrouillage
function toggle_ac_group(choice, elmt) {
	// On définit l'input du choix du groupe d'activités au cas où aucune activité n'est choisie
	document.getElementById('ac_group').value = choice;
	// On remet normal tous les boutons
	var btns = document.getElementsByClassName('ac_group_btn');
	for (btn of btns) {
		btn.style.filter = 'brightness(1)';
		btn.style.borderColor = 'var(--input-color)';
	}
	// On met en évidence le bouton sélectionné
	elmt.style.borderColor = 'var(--prof-color)';
	// Libération de la liste d'activités
	document.getElementById('ac_ID').removeAttribute('disabled');
	document.getElementById('ac_ID').style.borderColor = 'var(--prof-color)';
	// On cache tous les groupes d'activités
	let optgroups = document.getElementById('ac_ID').getElementsByTagName('optgroup');
	for (o of optgroups) { o.setAttribute('hidden', 'hidden'); }
	// On affiche le groupe sélectionné
	document.getElementById(choice).removeAttribute('hidden');
}

// Fonction permettant de libérer le contrôle des users pour le verrouillage
function toggle_us_group(choice, elmt) {
	// On définit l'input du choix du groupe au cas où aucun élève ne serait choisi
	document.getElementById('us_group').value = choice;
	// On remet normal tous les boutons
	var btns = document.getElementsByClassName('us_group_btn');
	for (btn of btns) {
		btn.style.filter = 'brightness(1)'; 
		btn.style.borderColor = 'var(--input-color)';
	}
	// On met en évidence le bouton sélectionné
	elmt.style.borderColor = 'var(--prof-color)';
	// Libération de la liste d'utilisateurs
	document.getElementById('us_ID').removeAttribute('disabled');
	document.getElementById('us_ID').style.borderColor = 'var(--prof-color)';
	// On cache tous les groupes d'utilisateurs
	let optgroups = document.getElementById('us_ID').getElementsByTagName('optgroup');
	for (o of optgroups) { o.setAttribute('hidden', 'hidden'); }
	// On affiche le groupe sélectionné
	document.getElementById(choice).removeAttribute('hidden');
}


/**
 * Fonction permettant d'ajouter un élément input hidden au DOM
 *
 * @param	string idname Identifiant/name du DOM de l'élément à créer
 * @param	string valeur La valeur correspondante à envoyer par le formulaire mainform
 * @param	bool raw true pour rajouter une classe "rawdata" sur le bouton au cas où on 
 * 			transmet des données utilisateur
 */
function ajouterDonnee(idname, valeur, raw = false) {
    const form = document.getElementById('mainform');
    
    // On vérifie si l'input existe déjà pour éviter les doublons
    if (!document.getElementById(idname)) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = idname;
        input.value = valeur;
        input.id = idname;
        if (!raw) input.classlist = 'rawdata';
		
        form.appendChild(input);
    }
}

// Fonction permettant de signifier au formulaire le clic sur le bouton sauvegarder
// - pour les activités normales, la valeur est le numéro de partie it_part
// - pour les activités python, la valeur est le numéro d'item it_ID
function submitSave(form) {
    // éviter les doublons
    let existing = form.querySelector('input[name="save"]');
    if (!existing) {
        form.insertAdjacentHTML('beforeend', '<input type="hidden" name="save" form="mainform">');
    }
    // ✅ AJOUT IMPORTANT
    allowUnload = true;

    //form.submit();
	form.requestSubmit();	// prend en compte le js
}

// Fonction d'animation et de déclenchement du bouton de sauvegarde
let saveInProgress = false;

function triggerSaveWithFeedback(btn) {
    if (saveInProgress) return;
    saveInProgress = true;

    btn.classList.add("save-pulse");

    const form = document.getElementById('mainform');

    setTimeout(() => {
        submitSave(form);
    }, 300); // raccourci → évite conflits
}



// Fonction permettant de rajouter un input pour le delete task
function add_delete_task_input(ta_ID = 0, ta_number = 0) {
	var form = document.getElementById('mainform');
	form.insertAdjacentHTML('beforeend', '<input type="hidden" name="ta_delete'+ta_number.toString()+'" value="'+ta_ID.toString()+'" form="mainform">');
	// On rajoute une croix pour indiquer la suppression programmée lors de la prochaine sauvegarde
	document.getElementById('task_modif'+ta_number.toString()).insertAdjacentHTML('afterbegin', '<img src="/img/croix.png">');
}

// Fonction permettant de rajouter un input pour le new item
function add_new_item_input(valeur = 0) {
	var form = document.getElementById('mainform');
	form.insertAdjacentHTML('beforeend', '<input type="hidden" name="new_item" value="'+valeur.toString()+'" form="mainform">');
}

// Fonction permettant de rajouter un champ caché avec l'identifiant de l'utilisateur
// @param: myform STR Identifiant du formulaire
//         us_ID INT identifiant de l'utilisateur
function add_us_ID_input(us_ID) {
	var form = document.getElementById('mainform');
	form.insertAdjacentHTML('afterbegin', '<input type="hidden" name="us_ID" value="' + us_ID + '">');
}

// Fonction permettant d'ajouter l'input de suppression d'une pièce jointe de la base de données
function toggle_delete_input(at_ID) {
	document.getElementById('deleteFile'+at_ID).toggleAttribute('disabled');
	document.getElementById('piecejointe'+at_ID).classList.toggle('toBeRemoved');
	if (document.getElementById('deleteFile'+at_ID).disabled) {
		document.getElementById('piecejointe'+at_ID).removeAttribute('title');
	} else {
		document.getElementById('piecejointe'+at_ID).setAttribute('title', 'Le fichier sera supprimé à la prochaine sauvegarde');
	}
}

// Fonction permettant d'annuler les modifications dans une console de pièce jointe
function cancel(it_ID) {
	document.getElementById('file'+it_ID).value = '';						// On désélectionne le fichier choisi
	document.getElementById('deleteFile'+it_ID).value = 'off';					// On annule la suppression
	document.getElementById('piecejointe'+it_ID).style.opacity = '1';		// On affiche la pièce jointe
	document.getElementById('message'+it_ID).innerHTML = '';
	document.getElementById('alert'+it_ID).innerHTML = '';
}

// Fonction permettant de signifier au formulaire le clic sur le bouton 1ère ou Terminale
function add_menu_choice(menu) {
	var form = document.getElementById('mainform');
	form.insertAdjacentHTML('beforeend', '<input type="hidden" name="menu" value="'+menu+'">');
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////
///// FONCTIONS DE DRAG AND DROP ///////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Fonction permettant d'ajouter l'id de l'item que l'on souhaite déplacer dans la console de modification
/*function dragstartHandler(ev) {
	// Add different types of drag data
	ev.dataTransfer.setData("text/plain", ev.target.value);
	console.log("on déplace l'item n°" + ev.target.value.toString());
	ev.dataTransfer.dropEffect = "link";
}*/
function dragstartHandler(ev) {
	// Récupère l'ID complet de l'élément que l'on déplace (ex: "move_item_123")
	const itemID = ev.target.id;
	// Transfère cet ID dans les données de glisser-déposer
	ev.dataTransfer.setData("text/plain", itemID);
	console.log("on déplace l'item n°" + itemID);
	ev.dataTransfer.dropEffect = "link";
}

function dragoverHandler(ev) {
	ev.preventDefault();
	ev.dataTransfer.dropEffect = "link";
	ev.target.style.borderColor = 'var(--second-color)';
}

function dropHandler(ev) {
	ev.preventDefault();
	// Get the id of the target and add the moved element to the target's DOM
	const data = ev.dataTransfer.getData("text/plain");
	//ev.target.appendChild(document.getElementById(data));
	ev.target.value = data;
}







// Fonction permettant de vérifier la piece jointe (taille et extension)
function checkNewAttachment(it_ID, npj) {
	const input = document.getElementById("file" + it_ID);
	const file = input.files[0];
	const alertBox = document.getElementById("alert" + it_ID);

	const allowedTypes = [
		'image/jpeg', 'image/png', 'image/bmp',
		'application/pdf', 'application/py', 'application/fls'
	];

	const imageTypes = ['image/jpeg', 'image/png', 'image/bmp'];

	if (!file) return false;

	if (npj >= maxFilePj) {
		alert(`Vous êtes limité à ${maxFilePj} pièces jointes`);
		input.value = '';
		return false;
	}

	if (!allowedTypes.includes(file.type)) {
		alert('Extension non autorisée');
		input.value = '';
		return false;
	}

	if (file.size > maxFileSize) {
		if (imageTypes.includes(file.type)) {
			alertBox.innerHTML = 'Attention, le fichier sera réduit en taille!';
			freeSave();
			return true;
		} else {
			alert('Taille de fichier trop importante');
			input.value = '';
			return false;
		}
	}

	alertBox.innerHTML = '';
	freeSave();
	return true;
}

// Fonction permettant de récupérer le contenu du presse-papier pour le mettre dans un fichier en input file
async function catchClipBoard(it_ID, us_ID) {
	const input = document.getElementById('file' + it_ID);
	const alertBox = document.getElementById('alert' + it_ID);

	try {
		const { state } = await navigator.permissions.query({ name: "clipboard-read" });
		if (state === "denied") throw new Error();

		const items = await navigator.clipboard.read();

		const imageItem = items.find(item => item.types.includes("image/png"));
		if (!imageItem) throw new Error();

		const blob = await imageItem.getType("image/png");
		const file = new File([blob], `capture_${us_ID}_${it_ID}.png`, {
			type: "image/png"
		});

		const dt = new DataTransfer();
		dt.items.add(file);
		input.files = dt.files;

		if (file.size > maxFileSize) {
			alertBox.innerText = 'Attention, le fichier sera réduit en taille!';
		} else {
			alertBox.innerText = '';
		}

		freeSave();

	} catch (e) {
		console.error(e);
		alert("Impossible de récupérer la capture d'écran dans le presse-papier");
	}
}


// Fonction permettant d'ajouter une novelle tâche sur un item lors de la modification prof
function add_new_task(num) {
	var modif = document.getElementById("tasks_modif");
	modif.insertAdjacentHTML('beforeend', ' \
	<div id="task'+num+'" class="task modif"> \
		<div class="param integer"> \
			<label for="ta_number'+num+'">Task n°'+num+'</label> \
			<input type="number" id="ta_number'+num+'" name="ta_number'+num+'" value="'+num+'" form="mainform"> \
			<label for="ta_ID'+num+'">ID task n°'+num+'</label> \
			<input type="number" id="ta_ID'+num+'" disabled> \
		</div> \
		<div class="param"> \
			<label for="task_ta_text'+num+'">Text</label> \
			<textarea id="task_ta_text'+num+'" class="item rawdata" name="ta_text'+num+'" rows=3 oninput="freeSave(); autoResizeTextarea(this);" onfocus="addBtnBar(this.id);" onfocusout="document.getElementById(\'editionBar\').remove();" form="mainform"></textarea> \
		</div> \
		<div class="param"> \
			<label for="task_ta_englishtext'+num+'">English Text</label> \
			<textarea id="task_ta_englishtext'+num+'" class="item rawdata" name="ta_englishtext'+num+'" rows=3 oninput="freeSave(); autoResizeTextarea(this);" onfocus="addBtnBar(this.id);" onfocusout="document.getElementById(\'editionBar\').remove();" form="mainform"></textarea> \
		</div> \
		<div class="param"> \
			<label for="task_ta_input'+num+'">Input</label> \
			<textarea id="task_ta_input'+num+'" class="item rawdata" name="ta_input'+num+'" rows=3 oninput="freeSave(); autoResizeTextarea(this);" onfocus="addBtnBar(this.id);" onfocusout="document.getElementById(\'editionBar\').remove();" form="mainform"></textarea> \
		</div> \
		<div class="param"> \
			<label for="task_ta_result'+num+'">Result</label> \
			<textarea id="task_ta_result'+num+'" class="item rawdata" name="ta_result'+num+'" rows=3 oninput="freeSave(); autoResizeTextarea(this);" onfocus="addBtnBar(this.id);" onfocusout="document.getElementById(\'editionBar\').remove();" form="mainform"></textarea> \
		</div> \
	</div>');
	return num+1;
}


// Fonction permettant d'afficher le bouton step by step lorsque le bas de page est atteint
// et de mettre un contrôle permettant la mise à jour de la progression
function show_step_by_step_button(first_step_ID, st_progress) {
	var endFlag = false;
	jQuery(window).scroll(function () {
		if ((jQuery(window).height() + jQuery(window).scrollTop() >= jQuery(document).height() - 1) & !endFlag) {
			document.getElementById("endLesson").innerHTML = '<h3>Vous êtes arrivé au bout de la leçon, il est temps de vous entrainer sur le pas à pas. cliquez sur le bouton ci-contre.</h3>'
			document.getElementById("endLesson").innerHTML += '<button id="stepByStepButton" type="submit" name="python_it_choice" value="'+first_step_ID.toString()+'"></button>';
			if (st_progress == 0) {
				document.getElementById("endLesson").innerHTML += '<input type="hidden" name="st_progress" value="'+first_step_ID.toString()+'">';
			}
			endFlag = true;
		}
	});
}

function compare_values(answer, reference) {
	//console.log('answer: ', answer);
	//console.log('reference: ', reference);
    if (reference === null) return true;
    if (typeof answer !== 'string') answer = String(answer);
    if (typeof reference !== 'string') reference = String(reference);
    answer = answer.trim();
    reference = reference.trim();

    if (answer === reference) return true;

    let ansLines = answer.split(/\r\n|\n|\r/);
    let refLines = reference.split(/\r\n|\n|\r/);
	//console.log('answer lignes: ', ansLines);
	//console.log('reference lignes: ', refLines);

    if (ansLines.length !== refLines.length) {
        return false;
    }

    const EPS = 1e-9; // tolérance pour comparaisons flottantes

    for (let i = 0; i < ansLines.length; i++) {
        let a = ansLines[i].trim();
        let r = refLines[i].trim();
        // Essayer conversion en nombre (float)
		let na = Number(a.replace(',', '.'));
        //let na = parseFloat(a.replace(',', '.')); // accepte virgule
        let nr = Number(r.replace(',', '.'));
        //let nr = parseFloat(r.replace(',', '.')); // accepte virgule

        if (!isNaN(na) && !isNaN(nr)) {
			console.log('ici');
            // comparer avec tolérance relative si nécessaire
            if (Math.abs(na - nr) > EPS) {
                // tolérance proportionnelle si valeurs grandes
                const rel = Math.max(1, Math.abs(nr));
                if (Math.abs(na - nr) > EPS * rel) {
                    console.log('Nombres différents:', na, nr);
                    return false;
                }
            }
        } else {
           // comparaison texte exacte (sensible à la casse)
            if (a !== r) {
                console.log('Lignes texte différentes:\nAnswer: ', a, '\nRef: ', r);
                return false;
            }
        }
    }
    return true;
}


// Fonctions affichant l'image au survol d'une miniature (+suppression) ou d'un texte BO
function mouseOverImg(src) {
	document.getElementById('at_big').style.visibility = 'visible';
	document.getElementById('grandeImage').src = src;
}
function mouseOutImg() {
	document.getElementById('at_big').style.visibility = 'hidden';
	document.getElementById('grandeImage').src = '';
}
function mouseOverBO(src) {
	document.getElementById('at_big').style.visibility = 'visible';
	document.getElementById('grandeImage').style.width = '400px';
	document.getElementById('grandeImage').src = src;
}
function mouseOutBO() {
	document.getElementById('at_big').style.visibility = 'hidden';
	document.getElementById('grandeImage').src = '';
}

// Fonction permettant de cocher toutes les cases du verrouillage
function modify_authorizations(activity, nusers, le_ID, i) {
	for (let user = 0; user < nusers; user++) {
		// Autoriser les boutons
		document.getElementById('st_authorization_'+activity+'_'+user+'_'+le_ID).removeAttribute('disabled', '');
		// Cocher l'élément radiochoisi
		document.getElementById('st_authorization_'+activity+'_'+user+'_'+le_ID+'_'+i).setAttribute('checked', '');
		// Décocher les trois autres éléments radio
		for (let radio = 0; radio < 4; radio++) {
			if (radio != i) {
				document.getElementById('st_authorization_'+activity+'_'+user+'_'+le_ID+'_'+radio).removeAttribute('checked', '');
			}
		}
	}
}

// Fonction permettant d'afficher ou non le récapitulatif prof/eval pour les premières
function select_only(choice) {
	if (choice == '1') {
		var elements = document.getElementsByClassName('Première');		// cases cibles
		var checkbox = document.getElementById('select_only_1eres');	// Checkbox
	} else if (choice == 'T') {
		var elements = document.getElementsByClassName('Terminale');	// cases cibles
		var checkbox = document.getElementById('select_only_Tales');	// Checkbox
	}
	if (checkbox.checked) {
		for (var i = 0; i < elements.length; i++) {
			if (elements[i].tagName == 'TR') {
				elements[i].style.display = 'table-row';
			} else if (elements[i].tagName == 'TD' || elements[i].tagName == 'TH') {
			//} else {
				elements[i].style.display = 'table-cell';
			}
		}
	} else {
		for (var i = 0; i < elements.length; i++) {
			elements[i].style.display = 'none';
		}
	}
}

// Fonction permettant la libération du bouton de sauvegarde en cas de modification de formulaire
function freeSave() {
	var save_button = document.getElementById('save_button');
	save_button.removeAttribute('disabled');
}


// Fonction permettant de vérifier la validité des informations pour un nouvel utilisateurs
function check_new_user() {
	var us_lastname = document.getElementById('new_us_lastname').value;
	var us_firstname = document.getElementById('new_us_firstname').value;
	if (us_lastname == '' || us_firstname == '') {
		alert('Vous devez saisir le nom et le prénom du nouvel utilisateur!');
		return false;
	}
	return true;
}

// Encodeur UTF-8 -> Base64 puis ROT13
function encodeFormDataObf() {
    // helper : ROT13 sur une chaîne (A-Z, a-z)
    function rot13(str) {
        return str.replace(/[A-Za-z]/g, function(c) {
            const base = (c <= "Z") ? 65 : 97;
            return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
        });
    }

    for (const item of document.getElementsByClassName('rawdata')) {
        const content = item.value;

        // Encodage UTF-8 -> Base64 (sécurisé pour UTF-8)
        const b64 = btoa(unescape(encodeURIComponent(content)));

        // Obfuscation ROT13 du texte Base64
        const obf = rot13(b64);

        // Optionnel : remplacer '=' par '-' si tu veux éviter '=' dans le payload
        // const obf2 = obf.replace(/=/g, '-');

        const name = item.getAttribute('name');
        if (name) item.removeAttribute('name');

        // on insère la version obfusquée dans un champ caché (envoi seul)
        item.insertAdjacentHTML(
            'afterend',
            '<textarea class="hidden" name="'+name+'" form="mainform">'+obf+'</textarea>'
        );
    }
}
// Fonction qui encode en Base64 toutes les réponses "rawdata"
function encodeFormDataBase64() {
    for (const item of document.getElementsByClassName('rawdata')) {
        // On récupère le contenu du champ
        const content = item.value;

        // Encodage UTF-8 -> Base64
        const encoded = btoa(unescape(encodeURIComponent(content)));

        // Récupération du name original
        const name = item.getAttribute("name");
        // On supprime le name du champ visible
        item.removeAttribute('name');

        // On insère une zone cachée avec la valeur encodée
        item.insertAdjacentHTML(
            'afterend',
            '<textarea class="hidden" name="'+name+'" form="mainform">'+encoded+'</textarea>'
        );
    }
}



/* DUMP BDD */

function handleUploadSubmit() {

    const fileInput = document.getElementById('backup-sqlfile');
    const category = document.getElementById('backup-category').value;
    const msg = document.getElementById('statusMsg');

    if (!fileInput.files.length) {
        alert("❌ Aucun fichier sélectionné.");
        return false;
    }

    const file = fileInput.files[0];
    const filename = file.name;

    // Vérification extension
    if (!filename.toLowerCase().endsWith('.sql')) {
        alert("❌ Le fichier doit être au format .sql");
        return false;
    }

    // Vérification cohérence nom / catégorie
    const expectedPrefix = "kh_" + category + "_";

    if (!filename.startsWith(expectedPrefix)) {
        alert(
            `⚠️ Le fichier (${filename}) ne correspond pas au type "${category}".\n` +
            `Il doit commencer par "${expectedPrefix}".`
        );
        return false;
    }

    // Définir sous-action
    document.getElementById('admin_subaction').value = 'upload';

    return true;
}


////// Console admin debug ///////

function setParam(name, value) {

	console.log("PARAM UPDATE:",name,value);

    const form = document.createElement("form");
    form.method = "POST";

    const inputName = document.createElement("input");
    inputName.type = "hidden";
    inputName.name = "parameter_input_name";
    inputName.value = name;

    const inputValue = document.createElement("input");
    inputValue.type = "hidden";
    inputValue.name = "parameter_input_value";
    inputValue.value = value;

    form.appendChild(inputName);
    form.appendChild(inputValue);

    document.body.appendChild(form);
    form.submit();
}