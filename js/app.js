const App={
  charts:{},
  toast(msg,type='info'){
    const t=document.getElementById('toast');
    if(!t)return alert(msg);
    t.textContent=msg;
    t.style.display='block';
    t.style.borderColor=type==='error'?'var(--red)':type==='success'?'var(--green)':'var(--line)';
    clearTimeout(this._toastTimer);
    this._toastTimer=setTimeout(()=>t.style.display='none',2800);
  },
  copyLink(){navigator.clipboard?.writeText(location.href).then(()=>this.toast('Enlace copiado','success')).catch(()=>prompt('Copia este enlace:',location.href))},
  async installPWA(){
    if(window.deferredInstallPrompt){
      window.deferredInstallPrompt.prompt();
      const choice=await window.deferredInstallPrompt.userChoice;
      window.deferredInstallPrompt=null;
      this.toast(choice.outcome==='accepted'?'Aplicación instalada':'Instalación cancelada');
    }else{
      this.toast('En Edge/Chrome abre el menú del navegador y elige “Instalar aplicación”.');
    }
  },
  applyTheme(){
    const settings=Storage.getSettings();
    document.body.classList.toggle('light',settings.theme==='light');
  },
  toggleTheme(){
    const settings=Storage.getSettings();
    settings.theme=settings.theme==='light'?'dark':'light';
    Storage.saveSettings(settings);
    this.applyTheme();
    this.toast(settings.theme==='light'?'Modo claro activado':'Modo oscuro activado','success');
  },
  today(){return new Date().toISOString().slice(0,10)},
  isOverdue(t){return t.due&&t.due<this.today()&&t.status!=='Completada'},
  fmt(d){if(!d)return'';const[y,m,da]=d.split('-');return`${da}/${m}/${y}`},
  dotColor(p){return p==='Alta'?'var(--red)':p==='Media'?'var(--orange)':'var(--green)'},
  pClass(p){return p==='Alta'?'pAlta':p==='Media'?'pMedia':'pBaja'},
  sClass(s){return s==='En proceso'?'sProceso':s==='Completada'?'sCompletada':s==='Vencida'?'sVencida':'sPendiente'},

  showSection(id){
    document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
    document.getElementById(id)?.classList.add('active');
    document.querySelectorAll('.nav button[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section===id));
    const titles={dashboard:'Dashboard',tasks:'Tareas',calendar:'Calendario',statusPanel:'Panel de Estado',deliveries:'Entregas Futuras',overdue:'Tareas Vencidas',stats:'Estadísticas',subjects:'Materias',priorities:'Prioridades',reminders:'Recordatorios',notifications:'Notificaciones',notes:'Notas',users:'Usuarios',settings:'Ajustes',trash:'Papelera',admin:'Administración'};
    const st=document.getElementById('sectionTitle'),sd=document.getElementById('sectionDesc');
    if(st)st.textContent=titles[id]||'TaskFlow Student';
    if(sd)sd.textContent='Gestiona este apartado de TaskFlow Student.';
    if(id==='calendar')Calendar.render();
    if(id==='stats')setTimeout(()=>this.renderCharts(),80);
    if(id==='users')this.renderUsers();
    if(id==='reminders')this.renderReminders();
    if(id==='notifications')this.renderNotifications();
    if(id==='trash')this.renderTrash();
    if(id==='admin')this.renderAdmin();
  },

  getFilteredTasks(){
    let tasks=Storage.getTasks();
    const q=document.getElementById('searchInput')?.value?.toLowerCase().trim()||'';
    const status=document.getElementById('filterStatus')?.value||'';
    const sort=document.getElementById('sortBy')?.value||'created';
    if(q)tasks=tasks.filter(t=>(t.name+t.description+t.subject+t.responsible).toLowerCase().includes(q));
    if(status)tasks=tasks.filter(t=>status==='Vencida'?this.isOverdue(t):t.status===status);
    const pri={Alta:1,Media:2,Baja:3};
    tasks.sort((a,b)=>sort==='due'?(a.due||'').localeCompare(b.due||''):sort==='priority'?(pri[a.priority]||9)-(pri[b.priority]||9):sort==='name'?a.name.localeCompare(b.name):(b.createdAt||'').localeCompare(a.createdAt||''));
    return tasks;
  },

  taskCard(t,panel=false){
    const status=this.isOverdue(t)?'Vencida':t.status;
    if(panel)return`<div class="kanban-card" draggable="true" ondragstart="PanelEstado.dragStart(event,'${t.id}')" ondragend="PanelEstado.dragEnd(event)" style="border-left-color:${this.dotColor(t.priority)}">
      <h4 style="margin:0 0 6px;font-size:14px">${escHtml(t.name)}</h4>
      <div class="meta">${escHtml(t.subject||'Sin materia')} · ${this.fmt(t.due)||'Sin fecha'}</div>
      <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
        <span class="pill ${this.pClass(t.priority)}">${t.priority}</span>
        <span class="pill ${this.sClass(status)}">${status}</span>
      </div>
      <div class="actions" style="margin-top:8px">
        <button class="edit" onclick="App.openTaskModal('${t.id}')">✏️</button>
        <button class="done" onclick="App.completeTask('${t.id}')">✓</button>
        <button class="del" onclick="App.deleteTask('${t.id}')">🗑</button>
      </div>
    </div>`;
    return`<div class="task-row">
      <span class="dot" style="background:${this.dotColor(t.priority)}"></span>
      <b>${escHtml(t.name)}</b>
      <span class="pill ${this.pClass(t.priority)}">${t.priority}</span>
      <span>${this.fmt(t.due)||'—'}</span>
      <span class="pill ${this.sClass(status)}">${status}</span>
      <div class="actions">
        <button class="edit" onclick="App.openTaskModal('${t.id}')">Editar</button>
        <button class="dup" onclick="App.duplicateTask('${t.id}')">Duplicar</button>
        <button class="done" onclick="App.completeTask('${t.id}')">✓</button>
        <button class="del" onclick="App.deleteTask('${t.id}')">🗑</button>
      </div>
    </div>`;
  },

  openTaskModal(id=null,date=''){
    const tasks=Storage.getTasks(),t=id?tasks.find(x=>x.id===id):null;
    const subjects=Storage.getSubjects(),modal=document.getElementById('taskModal');
    modal.className='modal-overlay';modal.style.display='flex';
    modal.innerHTML=`<div class="modal modal-wide"><div class="modal-header"><h3>${t?'✏️ Editar':'➕ Nueva'} tarea</h3><button class="modal-close" onclick="App.closeTaskModal()">×</button></div>
    <form id="taskModalForm">
      <div class="form-grid">
        <div class="form-group"><label>Nombre *</label><input id="tm_name" required value="${escHtml(t?.name||'')}"></div>
        <div class="form-group"><label>Materia</label><select id="tm_subject"><option value="">Sin materia</option>${subjects.map(s=>`<option ${t?.subject===s.name?'selected':''}>${escHtml(s.name)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Prioridad</label><select id="tm_priority"><option ${t?.priority==='Alta'?'selected':''}>Alta</option><option ${!t||t.priority==='Media'?'selected':''}>Media</option><option ${t?.priority==='Baja'?'selected':''}>Baja</option></select></div>
        <div class="form-group"><label>Estado</label><select id="tm_status"><option ${!t||t.status==='Pendiente'?'selected':''}>Pendiente</option><option ${t?.status==='En proceso'?'selected':''}>En proceso</option><option ${t?.status==='Completada'?'selected':''}>Completada</option></select></div>
        <div class="form-group"><label>Fecha límite *</label><input type="date" id="tm_due" required value="${t?.due||date||''}"></div>
        <div class="form-group"><label>Hora</label><input type="time" id="tm_time" value="${t?.time||''}"></div>
        <div class="form-group"><label>Responsable</label><input id="tm_responsible" value="${escHtml(t?.responsible||'')}"></div>
        <div class="form-group"><label>Color</label><input type="color" id="tm_color" value="${t?.color||'#8b35ff'}"></div>
      </div>
      <div class="form-group" style="margin-top:12px"><label>Descripción</label><textarea id="tm_description">${escHtml(t?.description||'')}</textarea></div>
      <div class="form-group" style="margin-top:12px"><label>Comentarios</label><input id="tm_comments" value="${escHtml(t?.comments||'')}"></div>
      <div style="display:flex;gap:10px;margin-top:18px">
        <button class="btn-primary" type="submit">💾 Guardar</button>
        <button class="btn-secondary" type="button" onclick="App.closeTaskModal()">Cancelar</button>
      </div>
    </form></div>`;
    document.getElementById('taskModalForm').onsubmit=e=>{e.preventDefault();this.saveTask(id)};
  },

  closeTaskModal(){const m=document.getElementById('taskModal');m.style.display='none';m.innerHTML=''},

  saveTask(id=null){
    const tasks=Storage.getTasks(),idx=id?tasks.findIndex(t=>t.id===id):-1;
    const taskNameValue=document.getElementById('tm_name').value.trim();
    if(taskNameValue.length<3||taskNameValue.length>80){this.toast('El nombre debe tener entre 3 y 80 caracteres.','error');return;}
    if(!document.getElementById('tm_due').value){this.toast('Selecciona una fecha límite.','error');return;}
    const data={id:id||uid(),name:taskNameValue,description:document.getElementById('tm_description').value.trim(),subject:document.getElementById('tm_subject').value,priority:document.getElementById('tm_priority').value,due:document.getElementById('tm_due').value,time:document.getElementById('tm_time').value,status:document.getElementById('tm_status').value,responsible:document.getElementById('tm_responsible').value.trim(),comments:document.getElementById('tm_comments').value.trim(),color:document.getElementById('tm_color').value,createdAt:idx>=0?tasks[idx].createdAt:new Date().toISOString()};
    if(idx>=0)tasks[idx]=data;else tasks.push(data);
    Storage.saveTasks(tasks);
    Storage.addActivity(`${idx>=0?'Editó':'Creó'} la tarea "${data.name}"`);
    this.closeTaskModal();this.render();this.toast('Tarea guardada','success');
  },

  completeTask(id){
    const tasks=Storage.getTasks(),t=tasks.find(x=>x.id===id);
    if(t){t.status='Completada';Storage.saveTasks(tasks);Storage.addActivity(`Completó "${t.name}"`);this.render();this.toast('¡Tarea completada!','success')}
  },

  duplicateTask(id){
    const tasks=Storage.getTasks(),t=tasks.find(x=>x.id===id);
    if(t){tasks.push({...t,id:uid(),name:t.name+' (copia)',createdAt:new Date().toISOString()});Storage.saveTasks(tasks);this.render();this.toast('Tarea duplicada')}
  },

  deleteTask(id){
    if(!confirm('¿Mover tarea a la papelera?'))return;
    let tasks=Storage.getTasks();
    const t=tasks.find(x=>x.id===id);
    if(t){Storage.moveToTrash(t);Storage.addActivity(`Eliminó "${t.name}"`);}
    Storage.saveTasks(tasks.filter(x=>x.id!==id));
    this.render();this.toast('Tarea movida a la papelera');
  },

  clearTasks(){
    if(confirm('¿Eliminar todas las tareas y moverlas a la papelera?')){
      Storage.getTasks().forEach(t=>Storage.moveToTrash(t));
      Storage.saveTasks([]);this.render();
    }
  },

  // Trash
  renderTrash(){
    const el=document.getElementById('trashList');if(!el)return;
    const tr=Storage.getTrash();
    const cnt=document.getElementById('trashCount');
    if(cnt)cnt.textContent=`${tr.length} elemento(s)`;
    if(!tr.length){el.innerHTML=`<div class="empty"><div class="empty-icon">🗑️</div>La papelera está vacía.</div>`;return;}
    el.innerHTML=tr.map((t,i)=>`<div class="task-row">
      <span class="dot" style="background:${this.dotColor(t.priority)}"></span>
      <b>${escHtml(t.name)}</b>
      <span class="pill ${this.pClass(t.priority)}">${t.priority}</span>
      <span>${this.fmt(t.due)||'—'}</span>
      <span style="color:var(--muted);font-size:12px">Eliminado: ${new Date(t.deletedAt).toLocaleDateString('es-MX')}</span>
      <div class="actions">
        <button class="done" onclick="App.restoreTask(${i})">♻️ Recuperar</button>
        <button class="del" onclick="App.permanentDelete(${i})">❌ Eliminar</button>
      </div>
    </div>`).join('');
  },

  restoreTask(idx){
    const tr=Storage.getTrash(),t=tr[idx];
    if(!t)return;
    const tasks=Storage.getTasks();
    tasks.push({...t,deletedAt:undefined,status:t.status||'Pendiente'});
    Storage.saveTasks(tasks);
    tr.splice(idx,1);Storage.saveTrash(tr);
    Storage.addActivity(`Recuperó "${t.name}" de la papelera`);
    this.renderTrash();this.render();this.toast('Tarea recuperada','success');
  },

  permanentDelete(idx){
    if(!confirm('¿Eliminar definitivamente? Esta acción no se puede deshacer.'))return;
    const tr=Storage.getTrash();
    const t=tr[idx];
    tr.splice(idx,1);Storage.saveTrash(tr);
    if(t)Storage.addActivity(`Eliminó permanentemente "${t.name}"`);
    this.renderTrash();this.toast('Eliminado permanentemente');
  },

  emptyTrash(){
    if(!confirm('¿Vaciar toda la papelera? Esta acción es irreversible.'))return;
    Storage.saveTrash([]);this.renderTrash();this.toast('Papelera vaciada');
  },

  // Admin
  renderAdmin(){
    const tasks=Storage.getTasks(),users=Storage.getUsers();
    const overdue=tasks.filter(t=>this.isOverdue(t));
    const comp=tasks.filter(t=>t.status==='Completada');
    const activity=Storage.getActivity();
    const el=document.getElementById('adminStats');
    if(el)el.innerHTML=`
      <div class="cards-grid" style="margin-bottom:18px">
        <div class="stat-card"><div class="stat-icon" style="color:var(--purple)">👥</div><div class="stat-info"><small>Usuarios</small><strong>${users.length}</strong></div></div>
        <div class="stat-card"><div class="stat-icon" style="color:var(--cyan)">📋</div><div class="stat-info"><small>Total tareas</small><strong>${tasks.length}</strong></div></div>
        <div class="stat-card"><div class="stat-icon" style="color:var(--green)">✅</div><div class="stat-info"><small>Completadas</small><strong>${comp.length}</strong></div></div>
        <div class="stat-card"><div class="stat-icon" style="color:var(--red)">⚠️</div><div class="stat-info"><small>Vencidas</small><strong>${overdue.length}</strong></div></div>
      </div>
      <div class="panel"><div class="panel-head"><h3>⚡ Historial de actividad</h3><button class="btn-ghost btn-sm" onclick="App.renderAdmin()">🔄</button></div>
      ${activity.map(a=>`<div class="activity-item">⚡ <div><b>${escHtml(a.text)}</b><br><span>${a.date}</span></div></div>`).join('')||'<div class="empty">Sin actividad.</div>'}
      </div>
      <div class="panel" style="margin-top:18px"><div class="panel-head"><h3>👥 Usuarios registrados</h3></div>
      ${users.map(u=>`<div class="user-card">${Users.avatarHTML(u)}<div><b>${escHtml(u.fullName)}</b><br><span>${escHtml(u.email)} · <span class="badge badge-purple">${u.role}</span></span></div></div>`).join('')||'<div class="empty">Sin usuarios.</div>'}
      </div>`;
  },

  render(){
    const tasks=Storage.getTasks(),f=this.getFilteredTasks(),total=tasks.length;
    const comp=tasks.filter(t=>t.status==='Completada').length;
    const proc=tasks.filter(t=>t.status==='En proceso').length;
    const overdue=tasks.filter(t=>this.isOverdue(t));
    const today=this.today();

    // Stats bar
    const sv=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};
    sv('statTotal',total);sv('statComp',comp);sv('statProc',proc);sv('statOverdue',overdue.length);

    // Overdue badge nav
    const ob=document.getElementById('overdueBadge');
    if(ob)ob.textContent=overdue.length||'';

    // Task list
    const tl=document.getElementById('taskList');
    if(tl)tl.innerHTML=f.length?f.map(t=>this.taskCard(t)).join(''):`<div class="empty"><div class="empty-icon">🎯</div>No hay tareas que coincidan.</div>`;

    // Dashboard
    const dtl=document.getElementById('dashTaskList');
    const recent=tasks.sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,5);
    if(dtl)dtl.innerHTML=recent.length?recent.map(t=>this.taskCard(t)).join(''):`<div class="empty"><div class="empty-icon">🎯</div>Aún no hay tareas. ¡Crea la primera!</div>`;

    // Donut
    const alta=tasks.filter(t=>t.priority==='Alta').length;
    const media=tasks.filter(t=>t.priority==='Media').length;
    const baja=tasks.filter(t=>t.priority==='Baja').length;
    sv('donutTotal',total);sv('altaCount',alta);sv('mediaCount',media);sv('bajaCount',baja);
    sv('altaCount2',alta);sv('mediaCount2',media);sv('bajaCount2',baja);sv('donutTotal2',total);
    const dc=document.getElementById('donutCenter');
    if(dc&&total){const pct=Math.round((comp/total)*100);const a=alta/total*360,m=media/total*360,b=baja/total*360;dc.style.background=`conic-gradient(var(--red) 0 ${a}deg,var(--orange) ${a}deg ${a+m}deg,var(--green) ${a+m}deg 360deg)`;dc.querySelector('strong').textContent=pct+'%';}

    // Weekly goal
    const settings=Storage.getSettings();
    const weekComp=tasks.filter(t=>{if(t.status!=='Completada'||!t.due)return false;const d=new Date(t.due),now=new Date(today);return(now-d)/86400000<=7&&(now-d)/86400000>=0}).length;
    const wPct=Math.min(100,Math.round((weekComp/settings.weeklyGoal)*100));
    sv('weeklyGoalText',`${weekComp} / ${settings.weeklyGoal} completadas esta semana`);
    sv('goalPct',wPct+'%');
    const wf=document.getElementById('weeklyGoalFill');if(wf)wf.style.width=wPct+'%';
    const sp=document.getElementById('sideProgress');if(sp)sp.style.width=wPct+'%';
    const sm=document.getElementById('sideMessage');if(sm)sm.textContent=`${weekComp}/${settings.weeklyGoal} esta semana (${wPct}%)`;

    // Deliveries
    const upcoming=tasks.filter(t=>{if(!t.due||t.status==='Completada')return false;return t.due>=today;}).sort((a,b)=>a.due.localeCompare(b.due));
    const dl=document.getElementById('dashDeliveries');
    if(dl)dl.innerHTML=upcoming.slice(0,5).map(t=>`<div class="delivery-item"><div class="delivery-bar" style="background:${this.dotColor(t.priority)}"></div><div><b>${escHtml(t.name)}</b><br><span>${this.fmt(t.due)} · ${escHtml(t.subject||'Sin materia')}</span></div></div>`).join('')||'<div class="empty">Sin entregas próximas 🎉</div>';
    const dll=document.getElementById('deliveriesList');
    if(dll)dll.innerHTML=upcoming.length?upcoming.map(t=>`<div class="delivery-item"><div class="delivery-bar" style="background:${this.dotColor(t.priority)}"></div><div style="flex:1"><b>${escHtml(t.name)}</b><br><span>${this.fmt(t.due)} · ${escHtml(t.subject||'Sin materia')} · <span class="pill ${this.pClass(t.priority)}">${t.priority}</span></span></div><div class="actions"><button class="edit" onclick="App.openTaskModal('${t.id}')">Editar</button><button class="done" onclick="App.completeTask('${t.id}')">✓</button></div></div>`).join(''):`<div class="empty"><div class="empty-icon">📦</div>Sin entregas futuras pendientes.</div>`;

    // Overdue section
    const ol=document.getElementById('overdueList');
    const oc=document.getElementById('overdueCount');
    if(oc)oc.textContent=`${overdue.length} tarea(s) vencida(s)`;
    if(ol)ol.innerHTML=overdue.length?overdue.map(t=>`<div class="task-row" style="border-left:4px solid var(--red);background:rgba(255,75,92,.05)">
      <span class="dot" style="background:var(--red)"></span>
      <b>${escHtml(t.name)}</b>
      <span class="pill pAlta">${t.priority}</span>
      <span style="color:var(--red)">⚠️ ${this.fmt(t.due)}</span>
      <span class="pill sVencida">Vencida</span>
      <div class="actions">
        <button class="edit" onclick="App.openTaskModal('${t.id}')">Editar</button>
        <button class="done" onclick="App.completeTask('${t.id}')">✓ Completar</button>
        <button class="del" onclick="App.deleteTask('${t.id}')">🗑</button>
      </div>
    </div>`).join(''):`<div class="empty"><div class="empty-icon">✅</div>¡Sin tareas vencidas! Excelente trabajo.</div>`;

    // Panel de Estado (was Kanban)
    ['Pendiente','En proceso','Completada'].forEach(status=>{
      const col=document.getElementById(`panel_${status.replace(' ','_')}`);
      const cnt=document.getElementById(`panelCount_${status.replace(' ','_')}`);
      const colTasks=tasks.filter(t=>this.isOverdue(t)?status==='Vencida':t.status===status);
      if(col)col.innerHTML=colTasks.map(t=>this.taskCard(t,true)).join('')||`<div style="text-align:center;padding:24px;color:var(--muted);font-size:13px">Arrastra tareas aquí</div>`;
      if(cnt)cnt.textContent=colTasks.length;
    });

    // Activity
    const al=document.getElementById('activityLog');
    const act=Storage.getActivity().slice(0,8);
    if(al)al.innerHTML=act.map(a=>`<div class="activity-item">⚡ <div><b>${escHtml(a.text)}</b><br><span>${a.date}</span></div></div>`).join('')||'<div class="empty">Sin actividad reciente.</div>';

    // Stats section
    const stEl=document.getElementById('statsText');
    if(stEl)stEl.innerHTML=`
      <div class="settings-row"><div class="settings-label"><strong>Total de tareas</strong></div><span>${total}</span></div>
      <div class="settings-row"><div class="settings-label"><strong>Completadas</strong><span style="color:var(--green)">✅</span></div><span>${comp} (${total?Math.round(comp/total*100):0}%)</span></div>
      <div class="settings-row"><div class="settings-label"><strong>En proceso</strong><span style="color:var(--cyan)">⚡</span></div><span>${proc}</span></div>
      <div class="settings-row"><div class="settings-label"><strong>Pendientes</strong></div><span>${tasks.filter(t=>t.status==='Pendiente').length}</span></div>
      <div class="settings-row"><div class="settings-label"><strong>Vencidas</strong><span style="color:var(--red)">⚠️</span></div><span>${overdue.length}</span></div>
      <div class="settings-row"><div class="settings-label"><strong>Materias registradas</strong></div><span>${Storage.getSubjects().length}</span></div>`;

    // Suggestions
    Dashboard.renderSuggestions(tasks,today);

    // Footer
    const pct=total?Math.round(comp/total*100):0;
    sv('goalPctFooter',pct+'%');sv('footerTotal',total);

    this.updateNotifBadge();
    this.renderSubjects();
    this.renderPriorities();
  },

  renderCharts(){
    const tasks=Storage.getTasks();
    const alta=tasks.filter(t=>t.priority==='Alta').length;
    const media=tasks.filter(t=>t.priority==='Media').length;
    const baja=tasks.filter(t=>t.priority==='Baja').length;
    const comp=tasks.filter(t=>t.status==='Completada').length;
    const proc=tasks.filter(t=>t.status==='En proceso').length;
    const pend=tasks.filter(t=>t.status==='Pendiente').length;
    const ov=tasks.filter(t=>this.isOverdue(t)).length;
    if(typeof Chart==='undefined')return;
    const destroy=(id)=>{const c=Chart.getChart(id);if(c)c.destroy()};
    const opts={plugins:{legend:{labels:{color:'#aab4d1'}}},responsive:true,maintainAspectRatio:false};
    destroy('chartPriority');
    const cp=document.getElementById('chartPriority');
    if(cp)new Chart(cp,{type:'doughnut',data:{labels:['Alta','Media','Baja'],datasets:[{data:[alta,media,baja],backgroundColor:['rgba(255,75,92,.7)','rgba(255,177,43,.7)','rgba(44,255,135,.7)'],borderWidth:0}]},options:opts});
    destroy('chartStatus');
    const cs=document.getElementById('chartStatus');
    if(cs)new Chart(cs,{type:'bar',data:{labels:['Pendiente','En proceso','Completada','Vencida'],datasets:[{data:[pend,proc,comp,ov],backgroundColor:['rgba(255,177,43,.6)','rgba(0,213,255,.6)','rgba(44,255,135,.6)','rgba(255,75,92,.6)'],borderRadius:8,borderSkipped:false}]},options:{...opts,scales:{x:{ticks:{color:'#aab4d1'},grid:{display:false}},y:{ticks:{color:'#aab4d1',stepSize:1},grid:{color:'rgba(255,255,255,.05)'}}}}});
    destroy('chartSubject');
    const subjMap={};tasks.forEach(t=>{if(t.subject)subjMap[t.subject]=(subjMap[t.subject]||0)+1});
    const cx=document.getElementById('chartSubject');
    if(cx)new Chart(cx,{type:'bar',data:{labels:Object.keys(subjMap).length?Object.keys(subjMap):['Sin datos'],datasets:[{data:Object.values(subjMap).length?Object.values(subjMap):[0],backgroundColor:'rgba(139,53,255,.6)',borderRadius:8,borderSkipped:false}]},options:{...opts,indexAxis:'y',scales:{x:{ticks:{color:'#aab4d1',stepSize:1},grid:{color:'rgba(255,255,255,.05)'}},y:{ticks:{color:'#aab4d1'},grid:{display:false}}}}});
    destroy('chartWeekly');
    const today=this.today();
    const days7=[],compByDay=[];
    for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const ds=d.toISOString().slice(0,10);days7.push(['D','L','M','X','J','V','S'][d.getDay()]);compByDay.push(tasks.filter(t=>t.due===ds&&t.status==='Completada').length);}
    const cw=document.getElementById('chartWeekly');
    if(cw)new Chart(cw,{type:'line',data:{labels:days7,datasets:[{label:'Completadas',data:compByDay,borderColor:'#8b35ff',backgroundColor:'rgba(139,53,255,.18)',fill:true,tension:.4,pointBackgroundColor:'#8b35ff',pointRadius:4}]},options:{...opts,scales:{x:{ticks:{color:'#aab4d1'},grid:{color:'rgba(255,255,255,.05)'}},y:{ticks:{color:'#aab4d1',stepSize:1},grid:{color:'rgba(255,255,255,.05)'}}}}});
  },

  saveSubject(){
    const name=document.getElementById('sub_name').value.trim();
    if(!name){this.toast('Nombre requerido','error');return;}
    const subjects=Storage.getSubjects();
    subjects.push({id:uid(),name,prof:document.getElementById('sub_prof').value.trim(),room:document.getElementById('sub_room').value.trim(),color:document.getElementById('sub_color').value,notes:document.getElementById('sub_notes').value.trim()});
    Storage.saveSubjects(subjects);
    document.getElementById('subjectForm').reset();
    Storage.addActivity(`Registró la materia "${name}"`);
    this.render();this.toast('Materia guardada','success');
  },

  renderSubjects(){
    const el=document.getElementById('subjectsList');if(!el)return;
    const subs=Storage.getSubjects();
    const taskCounts={};Storage.getTasks().forEach(t=>{if(t.subject)taskCounts[t.subject]=(taskCounts[t.subject]||0)+1});
    el.innerHTML=subs.map(s=>`<div class="subject-card" style="border-left:5px solid ${s.color}">
      <h3 style="margin-bottom:8px">${escHtml(s.name)}</h3>
      <p style="margin:4px 0;color:var(--muted);font-size:13px">👨‍🏫 ${escHtml(s.prof||'Sin profesor')}</p>
      <p style="margin:4px 0;color:var(--muted);font-size:13px">🏫 ${escHtml(s.room||'Sin aula')}</p>
      ${s.notes?`<p style="margin:4px 0;color:var(--muted);font-size:12px">📝 ${escHtml(s.notes)}</p>`:''}
      <p style="margin:8px 0 0;font-size:12px">📋 ${taskCounts[s.name]||0} tarea(s)</p>
      <button class="btn-danger btn-sm" style="margin-top:10px" onclick="App.deleteSubject('${s.id}')">Eliminar</button>
    </div>`).join('')||`<div class="empty"><div class="empty-icon">📚</div>No hay materias registradas.</div>`;
  },

  deleteSubject(id){Storage.saveSubjects(Storage.getSubjects().filter(s=>s.id!==id));this.render()},

  renderPriorities(){
    const el=document.getElementById('prioritiesContent');
    if(el)el.innerHTML=`<div class="cards-grid">
      <div class="priority-card"><h3 class="pAlta">🔴 Alta</h3><p>Urgente o esencial para entregar pronto. Hazla hoy.</p></div>
      <div class="priority-card"><h3 class="pMedia">🟡 Media</h3><p>Importante pero no crítica. Planea hacerla esta semana.</p></div>
      <div class="priority-card"><h3 class="pBaja">🟢 Baja</h3><p>Complementaria o de mejora. Puede esperar sin problema.</p></div>
    </div>`;
  },

  renderReminders(){
    const el=document.getElementById('remindersList');if(!el)return;
    const days=Storage.getSettings().reminderDays,now=new Date(this.today());
    const items=Storage.getTasks().filter(t=>{if(!t.due||t.status==='Completada')return false;const diff=(new Date(t.due)-now)/86400000;return diff>=0&&diff<=days}).sort((a,b)=>a.due.localeCompare(b.due));
    el.innerHTML=items.map(t=>{
      const diff=Math.round((new Date(t.due)-now)/86400000);
      return`<div class="delivery-item"><div class="delivery-bar" style="background:${diff===0?'var(--red)':diff===1?'var(--orange)':'var(--cyan)'}"></div><div><b>${escHtml(t.name)}</b><br><span>Vence el ${this.fmt(t.due)} · ${diff===0?'¡HOY!':diff===1?'Mañana':`En ${diff} días`}</span></div></div>`;
    }).join('')||`<div class="empty"><div class="empty-icon">⏰</div>Sin recordatorios próximos.</div>`;
  },

  checkOverdueNotifs(){
    const existing=Storage.getNotifs(),names=new Set(existing.map(n=>n.text));
    Storage.getTasks().filter(t=>this.isOverdue(t)).forEach(t=>{
      const msg=`Tarea vencida: ${t.name}`;
      if(!names.has(msg)){existing.unshift({id:uid(),text:msg,date:new Date().toLocaleString('es-MX')});names.add(msg);}
    });
    Storage.saveNotifs(existing.slice(0,50));
  },

  renderNotifications(){
    const el=document.getElementById('notificationsList');if(!el)return;
    const n=Storage.getNotifs();
    el.innerHTML=n.map(x=>`<div class="activity-item">🔔 <div><b>${escHtml(x.text)}</b><br><span>${x.date}</span></div></div>`).join('')||`<div class="empty"><div class="empty-icon">🔔</div>No hay notificaciones.</div>`;
  },

  updateNotifBadge(){
    const n=Storage.getNotifs().length,b=document.getElementById('notifBadgeCount');
    if(b)b.textContent=n?n:'';
    const d=document.getElementById('notifDot');if(d)d.style.display=n?'block':'none';
  },

  saveNotes(){Storage.saveNotes(document.getElementById('notesBox').value);this.toast('Notas guardadas','success')},

  saveSettings(){
    const theme=document.getElementById('set_theme')?.value||'dark';
    Storage.saveSettings({weeklyGoal:+document.getElementById('set_goal').value||5,reminderDays:+document.getElementById('set_remind').value||2,notifications:document.getElementById('set_notif').checked,theme});
    this.applyTheme(theme);
    this.render();this.toast('Configuración guardada','success');
  },

  applyTheme(theme){
    document.body.classList.toggle('theme-light',theme==='light');
  },

  renderUsers(){
    const el=document.getElementById('usersList');if(!el)return;
    const users=Storage.getUsers();
    el.innerHTML=users.map(u=>`<div class="user-card">${Users.avatarHTML(u)}<div><b>${escHtml(u.fullName)}</b><br><span>${escHtml(u.email)} · <span class="badge badge-purple">${u.role}</span></span><br><small style="color:var(--muted)">Registrado: ${new Date(u.createdAt).toLocaleDateString('es-MX')}</small></div></div>`).join('')||`<div class="empty"><div class="empty-icon">👥</div>No hay usuarios registrados.</div>`;
  },

  updateSidebarUser(){
    const u=Users.getCurrent();
    const name=document.getElementById('currentUserName'),role=document.getElementById('currentUserRole');
    const av=document.getElementById('sidebarAvatar'),avbtn=document.getElementById('avatarBtn');
    if(name)name.textContent=u?.fullName?.split(' ')[0]||'Invitado';
    if(role)role.textContent=u?.role||'Sin sesión';
    if(av)av.innerHTML=u?.avatar?`<img src="${u.avatar}" style="width:100%;height:100%;object-fit:cover">`:Users.getInitials(u?.fullName||'?');
    if(avbtn)avbtn.textContent=Users.getInitials(u?.fullName||'A');
  },

  showAuthModal(tab='login'){document.getElementById('authModal').style.display='flex';this.switchAuthTab(tab)},
  hideAuthModal(){document.getElementById('authModal').style.display='none'},

  switchAuthTab(tab){
    document.querySelectorAll('.modal-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
    document.querySelectorAll('.auth-form').forEach(f=>f.style.display=f.id===`form_${tab}`?'block':'none');
  },

  doRegister(){
    try{
      const pass=document.getElementById('reg_pass').value;
      if(!document.getElementById('reg_name').value.trim())throw new Error('El nombre es requerido.');
      if(!document.getElementById('reg_email').value.trim())throw new Error('El correo es requerido.');
      if(!document.getElementById('reg_user').value.trim())throw new Error('El nombre de usuario es requerido.');
      if(pass.length<6)throw new Error('La contraseña debe tener mínimo 6 caracteres.');
      if(pass!==document.getElementById('reg_confirm').value)throw new Error('Las contraseñas no coinciden.');
      const u=Users.register({fullName:document.getElementById('reg_name').value.trim(),email:document.getElementById('reg_email').value.trim(),username:document.getElementById('reg_user').value.trim(),role:document.getElementById('reg_role').value,password:pass});
      Users.login(u.email,pass);this.hideAuthModal();this.updateSidebarUser();this.render();this.toast('¡Cuenta creada con éxito!','success');
    }catch(e){this.toast(e.message,'error')}
  },

  doLogin(){
    try{
      Users.login(document.getElementById('login_user').value.trim(),document.getElementById('login_pass').value);
      this.hideAuthModal();this.updateSidebarUser();this.checkOverdueNotifs();this.render();this.toast('Sesión iniciada','success');
    }catch(e){this.toast(e.message,'error')}
  },

  doLogout(){Users.logout();this.updateSidebarUser();this.showAuthModal('login')},

  openProfileModal(){
    const u=Users.getCurrent();
    if(!u){this.showAuthModal('login');return;}
    document.getElementById('profileModal').style.display='flex';
  },

  closeProfileModal(){document.getElementById('profileModal').style.display='none'},

  pickProfileAvatar(){
    const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
    inp.onchange=()=>{const f=inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{Users.updateCurrent({avatar:r.result});this.updateSidebarUser();this.toast('Foto actualizada','success');};r.readAsDataURL(f)};
    inp.click();
  },

  saveProfile(){
    const name=document.getElementById('prof_name')?.value?.trim();
    if(!name){this.toast('El nombre es requerido','error');return;}
    Users.updateCurrent({fullName:name,email:document.getElementById('prof_email')?.value?.trim(),username:document.getElementById('prof_user')?.value?.trim()});
    Storage.addActivity('Actualizó perfil');
    this.updateSidebarUser();this.closeProfileModal();this.toast('Perfil actualizado','success');
  },

  changePassword(){
    const u=Users.getCurrent();if(!u)return;
    if(document.getElementById('pass_current').value!==u.password){this.toast('Contraseña actual incorrecta','error');return;}
    const np=document.getElementById('pass_new').value;
    if(np.length<6){this.toast('Mínimo 6 caracteres','error');return;}
    if(np!==document.getElementById('pass_confirm').value){this.toast('Las contraseñas no coinciden','error');return;}
    Users.updateCurrent({password:np});Storage.addActivity('Cambió su contraseña');
    this.toast('Contraseña actualizada','success');
  },

  exportJSON(){
    const blob=new Blob([JSON.stringify({tasks:Storage.getTasks(),subjects:Storage.getSubjects(),users:Storage.getUsers(),activity:Storage.getActivity()},null,2)],{type:'application/json'});
    this.download(blob,'taskflow-backup.json');Storage.addActivity('Exportó datos en JSON');
  },

  importJSON(file){
    const r=new FileReader();
    r.onload=()=>{try{const d=JSON.parse(r.result);if(d.tasks)Storage.saveTasks(d.tasks);if(d.subjects)Storage.saveSubjects(d.subjects);if(d.users)Storage.saveUsers(d.users);Storage.addActivity('Importó datos desde JSON');this.render();this.toast('Datos importados correctamente','success');}catch{this.toast('Archivo inválido o corrupto','error');}};
    r.readAsText(file);
  },

  exportCSV(){
    const rows=[['Nombre','Materia','Prioridad','Fecha límite','Estado','Responsable','Descripción'],...Storage.getTasks().map(t=>[t.name,t.subject,t.priority,t.due,t.status,t.responsible,t.description])];
    const csv=rows.map(r=>r.map(x=>`"${String(x||'').replace(/"/g,'""')}"`).join(',')).join('\n');
    this.download(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}),'taskflow-tareas.csv');
    Storage.addActivity('Exportó tareas en CSV');
  },

  exportPDF(){window.print();Storage.addActivity('Exportó datos en PDF');},

  download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)},

  resetApp(){if(confirm('¿Reiniciar toda la aplicación? Se perderán todos los datos.')){Storage.clearAll();location.reload();}}
};
