import {learningStore,cleanSnapshot} from './learning-universe.js';
export function installSaveDialogStyles(root){
 if(root.querySelector('[data-place-save-style]'))return;
 const style=document.createElement('style');style.dataset.placeSaveStyle='';
 style.textContent='.place-save-dialog{color:#f5f7fb;background:#141820;border:1px solid #49515e;border-radius:14px;padding:22px;width:min(480px,calc(100vw - 36px));max-height:85vh;overflow:auto;box-shadow:0 24px 80px #0009;color-scheme:dark}.place-save-dialog::backdrop{background:#0009}.place-save-dialog form{display:grid;gap:14px}.place-save-dialog h2,.place-save-dialog p{margin:0}.place-save-dialog p{color:#bdc3cf;font-size:13px}.place-save-dialog label{display:grid;gap:5px;font-size:13px}.place-save-dialog input,.place-save-dialog textarea,.place-save-dialog select{width:100%;padding:9px;border:1px solid #555e6c;border-radius:8px;color:#f5f7fb;background:#0e1117;font:inherit}.place-save-dialog .place-save-actions{display:flex;gap:9px;justify-content:flex-end;flex-wrap:wrap}.place-save-dialog button{border:1px solid #485260;border-radius:8px;padding:9px 12px;background:#222834;color:#fff;font:inherit;cursor:pointer}.place-save-dialog button[type=submit]{background:#c93f56;border-color:#ff7889}.place-save-dialog :focus-visible{outline:2px solid #83bfff;outline-offset:3px}';
 (root.head||root).append(style);
}
export function openSaveExample(root,snapshot,{entry=null,onSaved=()=>{}}={}){
 const clean=cleanSnapshot(snapshot);if(!clean)return false;
 installSaveDialogStyles(root);
 const dialog=document.createElement('dialog');dialog.className='place-save-dialog';dialog.setAttribute('aria-labelledby','place-save-title');
 dialog.innerHTML='<form><h2 id="place-save-title">Save example</h2><p>Store this executed example and your notes in this browser.</p><label>Save as<select name="method"><option value="new">New example</option></select></label><label>Title<input name="title" required maxlength="80"></label><label>Algorithm Lab Notebook<textarea name="notes" rows="5" maxlength="3000" placeholder="What did you learn or want to revisit?"></textarea></label><p role="status"></p><div class="place-save-actions"><button type="button" data-cancel>Cancel</button><button type="submit">Save example</button></div></form>';
 const form=dialog.querySelector('form'),method=form.elements.method;
 if(entry){const opt=document.createElement('option');opt.value='update';opt.textContent='Update opened example';method.append(opt);method.value='update';}
 else method.closest('label').hidden=true;
 form.elements.title.value=entry?.title||clean.label||'My simulation';
 form.elements.notes.value=entry?.notes||'';
 dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
 form.onsubmit=e=>{e.preventDefault();const saved=learningStore.saveExample(clean,{title:form.elements.title.value,notes:form.elements.notes.value,id:method.value==='update'?entry?.id:undefined});
 if(!saved){form.querySelector('[role=status]').textContent='Could not save. Check browser storage and the 40-example notebook limit.';return;}
 dialog.close();onSaved(saved);};
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 (root.body||root).append(dialog);dialog.showModal();return true;
}
