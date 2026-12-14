document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('arborescence');
  if (!container) return;
  const form = document.querySelector('form#mainform, form[name="mainform"]');

  /* ===== création unique des éléments réutilisables ===== */
  const toolbox = document.createElement('div');
  toolbox.id = 'item-toolbox';
  toolbox.style.display = 'none';
  toolbox.innerHTML = `
    <button type="button" class="admin modif delete_item" title="Supprimer" aria-label="Supprimer">
      <img src="/img/croix.png" alt="Supprimer">
    </button>
    <button type="button" class="admin modif move_item" title="Déplacer" aria-label="Déplacer" draggable="true">
      <img src="/img/move.png" alt="Déplacer">
    </button>
  `;
  document.body.appendChild(toolbox);
  const btnDelete = toolbox.querySelector('button.delete_item');
  const btnMove = toolbox.querySelector('button.move_item');

  const insertBox = document.createElement('div');
  insertBox.id = 'item-insertbox';
  insertBox.style.display = 'none';
  insertBox.innerHTML = `
    <div class="admin modif new_item" role="group" aria-label="Insérer un nouvel item">
      <span style="margin-right:6px;">←</span>
      <button type="button" class="new_item_btn">New</button>
    </div>
  `;
  document.body.appendChild(insertBox);
  const newBtn = insertBox.querySelector('button.new_item_btn');

  let dragData = null;
  let hideTimer = null;

  /* helpers: attacher/détacher toolbox et insertBox à L'ITEM (pas au plus proche) */
  function attachToolboxToLi(li) {
    if (!li) return;
    // placer toolbox dedans (dernier enfant)
    if (toolbox.parentElement !== li) li.appendChild(toolbox);
    toolbox.style.display = '';
    const itId = li.dataset.itemId || li.getAttribute('data-item-id') || '';
    toolbox.dataset.itId = itId;
    btnDelete.dataset.itId = itId;
    btnMove.dataset.itId = itId;
  }
  function detachToolbox() {
    toolbox.style.display = 'none';
    delete toolbox.dataset.itId;
    delete btnDelete.dataset.itId;
    delete btnMove.dataset.itId;
  }

  function attachInsertBeforeLi(li) {
    if (!li || !li.parentNode) return;
    // insert insertBox before li
    if (li.previousElementSibling !== insertBox) {
      li.parentNode.insertBefore(insertBox, li);
    }
    insertBox.style.display = '';
    insertBox.dataset.targetItId = li.dataset.itemId || li.getAttribute('data-item-id') || '';
  }
  function detachInsertBox() {
    insertBox.style.display = 'none';
    delete insertBox.dataset.targetItId;
  }

  /* utilitaire : est-ce que relatedTarget est à l'intérieur du même li ? */
  function isRelatedInsideSameLi(li, related) {
    if (!related) return false;
    return li.contains(related);
  }

  /* ===== écouteurs robustes : mouseover/mouseout avec relatedTarget ===== */
  container.addEventListener('mouseover', (e) => {
    const li = e.target.closest('li.items');
    if (!li || !container.contains(li)) return;

    // si on venait d'un élément à l'intérieur du même li, ignorer (évite répétitions)
    if (isRelatedInsideSameLi(li, e.relatedTarget)) return;

    // cancel hide timer
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }

    // Attacher *toujours* insertBox avant l'item survolé (donc la valeur cible est l'ID du suivant)
    attachInsertBeforeLi(li);

    // Attacher toolbox *dans* L'ITEM (delete/move)
    attachToolboxToLi(li);
  });

  container.addEventListener('mouseout', (e) => {
    const li = e.target.closest('li.items');
    if (!li || !container.contains(li)) return;

    // si on reste dans le même LI (mouse moved to child), ignorer
    if (isRelatedInsideSameLi(li, e.relatedTarget)) return;

    // petit délai pour éviter flicker quand on déplace la souris vers la toolbox/insert
    hideTimer = setTimeout(() => {
      // si la souris n'est pas sur toolbox ni sur insertBox on les cache
      if (!toolbox.matches(':hover')) detachToolbox();
      if (!insertBox.matches(':hover')) detachInsertBox();
      hideTimer = null;
    }, 120);
  });

  // empêcher la disparition si on passe la souris sur toolbox/insertBox
  toolbox.addEventListener('mouseover', () => { if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; } });
  toolbox.addEventListener('mouseout', () => {
    const parentLi = toolbox.closest('li.items');
    if (!parentLi || !parentLi.matches(':hover')) detachToolbox();
  });
  insertBox.addEventListener('mouseover', () => { if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; } });
  insertBox.addEventListener('mouseout', () => {
    const nextLi = insertBox.nextElementSibling;
    if (!nextLi || !nextLi.matches(':hover')) detachInsertBox();
  });

  /* ===== delete handler ===== */
  btnDelete.addEventListener('click', (ev) => {
    ev.preventDefault();
    const itID = btnDelete.dataset.itId;
    if (!itID) return;
    if (!confirm("Souhaitez-vous vraiment supprimer l'élément n°" + itID + " ?")) return;
    if (!form) { console.warn('Formulaire mainform introuvable'); return; }
    let input = form.querySelector('input[name="admin_it_delete"]');
    if (!input) { input = document.createElement('input'); input.type='hidden'; input.name='admin_it_delete'; form.appendChild(input); }
    input.value = itID;
    form.submit();
  });

  /* ===== drag & drop (move) ===== */
  btnMove.addEventListener('dragstart', (ev) => {
    const itID = btnMove.dataset.itId;
    if (!itID) { ev.preventDefault(); return; }
    dragData = { itID: itID };
    try { ev.dataTransfer.setData('text/plain', itID); } catch (err) {}
    btnMove.classList.add('dragging');
  });
  btnMove.addEventListener('dragend', () => { btnMove.classList.remove('dragging'); });

  container.addEventListener('dragover', (e) => {
    const li = e.target.closest('li.items');
    if (!li || !container.contains(li)) return;
    e.preventDefault();
  });

  container.addEventListener('drop', (e) => {
    const li = e.target.closest('li.items');
    if (!li || !container.contains(li)) return;
    e.preventDefault();
    const destItId = li.dataset.itemId || li.getAttribute('data-item-id') || '';
    let sourceItId = dragData ? dragData.itID : null;
    if (!sourceItId) {
      try { sourceItId = e.dataTransfer.getData('text/plain'); } catch (err) { sourceItId = null; }
    }
    if (!sourceItId || !destItId) { dragData = null; return; }
    if (!form) { dragData = null; return; }
    let si = form.querySelector('input[name="move_item_src"]');
    if (!si) { si = document.createElement('input'); si.type='hidden'; si.name='move_item_src'; form.appendChild(si); }
    si.value = sourceItId;
    let di = form.querySelector('input[name="move_item_dest"]');
    if (!di) { di = document.createElement('input'); di.type='hidden'; di.name='move_item_dest'; form.appendChild(di); }
    di.value = destItId;
    form.submit();
    dragData = null;
  });

  /* ===== insert handler (new) ===== */
  newBtn.addEventListener('click', (ev) => {
    ev.preventDefault();
    // TARGET is the item *after* which the insertion should happen (we inserted before this li)
    const targetItId = insertBox.dataset.targetItId || '';
    // try existing function first
    if (typeof window.add_new_item_input === 'function') {
      window.add_new_item_input(targetItId);
      form.submit();
      return;
    }
    if (!form) { console.warn("Formulaire mainform introuvable pour l'insertion d'item"); return; }

    // if insertBox is before final line, treat as new_item_final if data-ac-id present
    const nextLi = insertBox.nextElementSibling;
    if (nextLi && nextLi.classList.contains('final') && nextLi.dataset.acId) {
      let input = form.querySelector('input[name="new_item_final"]');
      if (!input) { input = document.createElement('input'); input.type='hidden'; input.name='new_item_final'; form.appendChild(input); }
      input.value = nextLi.dataset.acId;
      form.submit();
      return;
    }

    // default: send new_item = the item ID of the following item (so insertion occurs before it)
    let input = form.querySelector('input[name="new_item"]');
    if (!input) { input = document.createElement('input'); input.type='hidden'; input.name='new_item'; form.appendChild(input); }
    input.value = targetItId;
    form.submit();
  });

}); // DOMContentLoaded end
