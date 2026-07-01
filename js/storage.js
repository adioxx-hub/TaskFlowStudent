const Storage={
  // Claves finales y consistentes de LocalStorage.
  keys:{
    tasks:'taskflow_tasks',
    users:'taskflow_users',
    session:'taskflow_current_user',
    subjects:'taskflow_subjects',
    notes:'taskflow_notes',
    notifs:'taskflow_notifications',
    settings:'taskflow_settings',
    activity:'taskflow_activity',
    trash:'taskflow_trash'
  },
  // Compatibilidad con versiones anteriores para no perder datos ya guardados.
  legacy:{
    tasks:['tf_tasks_v13','tf_tasks_v12','tf_tasks_v11','taskflowStudent_tasks'],
    users:['tf_users_v13','tf_users_v12','tf_users_v11','taskflowStudent_users'],
    session:['tf_session_v13','tf_session_v12','tf_session_v11','taskflowStudent_session'],
    subjects:['tf_subjects_v13','tf_subjects_v12','tf_subjects_v11','taskflowStudent_subjects'],
    notes:['tf_notes_v13','tf_notes_v12','tf_notes_v11','taskflowStudent_notes'],
    notifs:['tf_notifs_v13','tf_notifs_v12','tf_notifs_v11','taskflowStudent_notifs'],
    settings:['tf_settings_v13','tf_settings_v12','tf_settings_v11','taskflowStudent_settings'],
    activity:['tf_activity_v13','tf_activity_v12','tf_activity_v11','taskflowStudent_activity'],
    trash:['tf_trash_v13','tf_trash_v12','tf_trash_v11','taskflowStudent_trash']
  },
  read(k,f){
    try{
      const raw=localStorage.getItem(k);
      return raw!==null&&raw!==undefined&&raw!==''?JSON.parse(raw):f;
    }catch(e){
      console.warn('Storage read error',k,e);
      return f;
    }
  },
  write(k,v){
    try{
      localStorage.setItem(k,JSON.stringify(v));
      return true;
    }catch(e){
      console.error('Storage write error',k,e);
      alert('No se pudo guardar. Revisa el almacenamiento del navegador.');
      return false;
    }
  },
  readWithLegacy(name,f){
    let v=this.read(this.keys[name],null);
    if(v!==null)return v;
    for(const k of (this.legacy[name]||[])){
      v=this.read(k,null);
      if(v!==null){this.write(this.keys[name],v);return v;}
    }
    return f;
  },
  getTasks(){return this.readWithLegacy('tasks',[])},saveTasks(v){return this.write(this.keys.tasks,Array.isArray(v)?v:[])},
  getUsers(){return this.readWithLegacy('users',[])},saveUsers(v){return this.write(this.keys.users,Array.isArray(v)?v:[])},
  getSession(){return this.readWithLegacy('session',null)},saveSession(v){return v?this.write(this.keys.session,v):(localStorage.removeItem(this.keys.session),true)},
  getSubjects(){return this.readWithLegacy('subjects',[])},saveSubjects(v){return this.write(this.keys.subjects,Array.isArray(v)?v:[])},
  getNotes(){
    const v=localStorage.getItem(this.keys.notes);
    if(v!==null)return v;
    for(const k of this.legacy.notes){const old=localStorage.getItem(k);if(old!==null){localStorage.setItem(this.keys.notes,old);return old;}}
    return '';
  },
  saveNotes(v){try{localStorage.setItem(this.keys.notes,String(v||''));return true}catch(e){console.error('Storage notes error',e);return false}},
  getNotifs(){return this.readWithLegacy('notifs',[])},saveNotifs(v){return this.write(this.keys.notifs,Array.isArray(v)?v:[])},
  getSettings(){return Object.assign({weeklyGoal:5,reminderDays:2,notifications:true,theme:'dark'},this.readWithLegacy('settings',{}))},saveSettings(v){return this.write(this.keys.settings,v||{})},
  getActivity(){return this.readWithLegacy('activity',[])},addActivity(text){const a=this.getActivity();a.unshift({id:uid(),text,date:new Date().toLocaleString('es-MX')});this.write(this.keys.activity,a.slice(0,80))},
  getTrash(){return this.readWithLegacy('trash',[])},saveTrash(v){return this.write(this.keys.trash,Array.isArray(v)?v:[])},
  moveToTrash(task){const tr=this.getTrash();tr.unshift({...task,deletedAt:new Date().toISOString()});this.saveTrash(tr.slice(0,100))},
  exportAll(){return {tasks:this.getTasks(),users:this.getUsers(),subjects:this.getSubjects(),settings:this.getSettings(),trash:this.getTrash(),notifications:this.getNotifs(),activity:this.getActivity(),notes:this.getNotes()}},
  importAll(d={}){
    if(Array.isArray(d.tasks))this.saveTasks(d.tasks);
    if(Array.isArray(d.users))this.saveUsers(d.users);
    if(Array.isArray(d.subjects))this.saveSubjects(d.subjects);
    if(d.settings&&typeof d.settings==='object')this.saveSettings(d.settings);
    if(Array.isArray(d.trash))this.saveTrash(d.trash);
    if(Array.isArray(d.notifications))this.saveNotifs(d.notifications);
    if(Array.isArray(d.notifs))this.saveNotifs(d.notifs);
    if(Array.isArray(d.activity))this.write(this.keys.activity,d.activity);
    if(typeof d.notes==='string')this.saveNotes(d.notes);
  },
  clearAll(){Object.values(this.keys).forEach(k=>localStorage.removeItem(k));Object.values(this.legacy).flat().forEach(k=>localStorage.removeItem(k));}
};
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2)}
function escHtml(str=''){return String(str).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
