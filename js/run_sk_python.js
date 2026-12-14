// vérifie qu'implémentation de runit retourne bien une Promise
// async function qui exécute chaque runit puis compField
async function verifyProblem(inputIds, codeId, outputIds, expectedIds, checkIds, messageZone, it_ID) {
    console.log('Lancement des assertions pour', it_ID);
    document.getElementById(messageZone).innerHTML = '';
    let ok = 0;
    const n = inputIds.length;

    for (let i = 0; i < n; i++) {
        try {
            // attendre la fin de l'exécution Skulpt pour cette itération
            await runit(inputIds[i], codeId, outputIds[i], messageZone);
        } catch (err) {
            console.warn('Erreur runit sur', inputIds[i], err);
            // on continue quand même pour marquer l'assertion (compField lira la sortie)
        }

        // Après runit résolu, faire la comparaison et accumuler
        try {
            ok += compField(outputIds[i], expectedIds[i], checkIds[i]) || 0;
        } catch (err) {
            console.error('Erreur compField sur', outputIds[i], err);
        }
    }

    // Puis check final
    checkFinal(ok, n, messageZone, it_ID);
}

// output functions are configurable.  This one just appends some text
// to a pre element.
function outputFunc(text) { 
	// La variable outputID [string] doit être préalablement définie pour correspondre
	// à la zone d'output adéquate
	var mypre = document.getElementById(outputID); 
	mypre.innerHTML = mypre.innerHTML + text;
} 

// Comparaison des valeurs de deux champs
function compField(output, expected, check) {
	//console.log('Début de la comparaison: '+check+'('+inputID+', '+outputID+')');
	var value1 = document.getElementById(output).innerText;
	var value2 = document.getElementById(expected).innerText;
	//console.log('Output='+value1+' Expected='+value2);
	if (compare_values(value1, value2)) {
		document.getElementById(check).innerHTML = '<img src="/img/coche.png">';
		console.log('Fin de la comparaison: '+check+' =1');
		return 1;	// ok
	} else {
		document.getElementById(check).innerHTML = '<img src="/img/croix.png">';
		console.log('Fin de la comparaison: '+check+' =0');
		return 0;	//erreur
	}
}

// Vérification du résultat final, affichage des icones de validation
/*function checkFinal(ok, n, messageZone, it_ID, st_progress) {
	//console.log('Début du check final');
	if (ok === n) {
		var form = document.getElementById('mainform');
		form.insertAdjacentHTML('beforeend', '<input type="hidden" name="assert_ok" value="ok" form="mainform">');
		add_save_input(it_ID);
		form.requestSubmit();
		return true;
	} else {
		var message = "<p>Une ou plusieurs assertions ne sont pas vérifiées. Essayez encore!</p>";
		document.getElementById(messageZone).innerHTML += message;
		return false;
	}
}*/
function checkFinal(ok, n, messageZone, it_ID, st_progress) {

    if (ok === n) {

        const form = document.getElementById('mainform');

        // 1. assert_ok (sans doublon)
        let assertInput = form.querySelector('input[name="assert_ok"]');
        if (!assertInput) {
            assertInput = document.createElement("input");
            assertInput.type = "hidden";
            assertInput.name = "assert_ok";
            form.appendChild(assertInput);
        }
        assertInput.value = "ok";

        // 2. save (nouvelle logique unifiée)
        let saveInput = form.querySelector('input[name="save"]');
        if (!saveInput) {
            saveInput = document.createElement("input");
            saveInput.type = "hidden";
            saveInput.name = "save";
            form.appendChild(saveInput);
        }

        // 3. submit propre (déclenche scroll + encode)
        form.requestSubmit();

        return true;

    } else {
        var message = "<p>Une ou plusieurs assertions ne sont pas vérifiées. Essayez encore!</p>";
        document.getElementById(messageZone).innerHTML += message;
        return false;
    }
}

// Permet de récupérer les différents modules
function builtInRead(x) {
    if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined)
            throw "File not found: '" + x + "'";
    return Sk.builtinFiles["files"][x];
}

function inputFunc(prompt){
	// la variable globale inputID [string avec # devant] doit être préalablement
	// définie pour correspondre à la zone d'input adéquate
    return new Promise((resolve, reject) => {
		//console.log('Input='+$(inputID).val());
        var inputLines = $(inputID).val().split("\n");
        resolve(inputLines[0]);
        inputLines.shift();
		$(inputID).val(inputLines.join("\n"));
    });
}

// Here's everything you need to run a python program in skulpt
// grab the code from your textarea
// get a reference to your pre element for output
// configure the output function
// call Sk.importMainWithBody()
function runit(inField, codeField, outField, errorZone) {
	var input = document.getElementById(inField).value;
	var prog = document.getElementById(codeField).value;
	var mypre = document.getElementById(outField);
	mypre.innerHTML = ''; // On initialise la zone d'output
	Sk.pre = outField;
	inputID = "#" + inField;	// passage en variable globale
	outputID = outField;		// passage en variable globale
	Sk.configure({output:outputFunc, read:builtInRead, inputfun:inputFunc, inputfunTakesPrompt: true, __future__: Sk.python3});

    // Return the promise so the caller peut attendre la fin
    return Sk.misceval.asyncToPromise(function() {
        return Sk.importMainWithBody("<stdin>", false, prog, true);
    }).then(function(mod) {
        document.getElementById(inField).value = input;
        console.log("Succes de l'execution");
        // on résout => l'affichage dans la zone output devrait être fait
        return mod; // propagateur
    }).catch(function(err) {
        document.getElementById(inField).value = input;
        console.log(err.toString());
        document.getElementById(errorZone).innerHTML = '<p>' + err.toString() + '</p>';
        // rejette encore pour que l'appelant le sache
        return Promise.reject(err);
    });
}


let _stepState = null;
function initStepConsole(cfg) {
  // cfg: {inputId, codeId, outputId, messageZoneId, taskText:Array, taskResult:Array}
  _stepState = {
    inputId: String(cfg.inputId),
    codeId: String(cfg.codeId),
    outputId: String(cfg.outputId),
    messageZoneId: cfg.messageZoneId ? String(cfg.messageZoneId) : null,
    taskText: Array.isArray(cfg.taskText) ? cfg.taskText.slice() : [],
    taskResult: Array.isArray(cfg.taskResult) ? cfg.taskResult.slice() : [],
    nTask: (cfg.taskResult || []).length,
    taskCheck: Array((cfg.taskResult || []).length).fill(false),
    currentTask: 0
  };
}

async function runStepOnce() {
  if (!_stepState) {
    console.warn('Step console non initialisée');
    return;
  }
  const s = _stepState;
  if (s.currentTask >= s.nTask && s.nTask > 0) {
	console.log(s.nTask);
	console.log('Toutes les tâches déjà faites');
	return;
  }

  // vider messages
  if (s.messageZoneId) document.getElementById(s.messageZoneId).innerHTML = '';

  try {
    await runit(s.inputId, s.codeId, s.outputId, s.messageZoneId);
  } catch (err) {
    console.warn('runit rejetée (on continue pour marquer la tâche)', err);
  }

  const outEl = document.getElementById(s.outputId);
  const outputText = outEl ? outEl.textContent : '';

  const ref = (typeof s.taskResult[s.currentTask] !== 'undefined') ? s.taskResult[s.currentTask] : null;

  if (ref !== null && (compare_values(outputText, ref) || String(ref) === '')) {
    s.taskCheck[s.currentTask] = true;

    const taskEl = document.getElementById('task' + s.currentTask);
    if (taskEl && !taskEl.querySelector('img.task')) {
      taskEl.insertAdjacentHTML('beforeend', `<img class="task" src="img/coche.png">`);
    }

    if (s.currentTask < s.nTask - 1) s.currentTask++;
  }
  
  // déverrouillage bouton Next si dernière task cochée
  if (s.taskCheck[s.nTask - 1]) {
    const nextBtn = document.getElementById('nextButton');
    if (nextBtn) {
      nextBtn.removeAttribute('disabled');
      nextBtn.classList.add('unlocked');
    }
  }
}
