const Dashboard={
  clockTimer:null,
  startClock(){
    const update=()=>{
      const el=document.getElementById('datetimeDisplay');
      if(el)el.textContent=new Date().toLocaleString('es-MX',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
      const g=document.getElementById('greetingText');
      if(g){const h=new Date().getHours(),u=Users.getCurrent();g.textContent=`${h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches'}, ${u?.fullName?.split(' ')[0]||'Estudiante'} 👋`}
    };
    update();
    clearInterval(this.clockTimer);
    this.clockTimer=setInterval(update,60000);
  },
  renderSuggestions(tasks,today){
    const el=document.getElementById('suggestionsList');
    if(!el)return;
    const sugs=[];
    const overdue=tasks.filter(t=>t.due&&t.due<today&&t.status!=='Completada');
    const upcoming=tasks.filter(t=>{if(!t.due||t.status==='Completada')return false;const diff=(new Date(t.due)-new Date(today))/86400000;return diff>=0&&diff<=3});
    const thisWeekComp=tasks.filter(t=>{if(t.status!=='Completada'||!t.due)return false;const d=new Date(t.due),now=new Date(today);const diff=(now-d)/86400000;return diff>=0&&diff<=7});
    const subjMap={};
    tasks.forEach(t=>{if(t.subject)subjMap[t.subject]=(subjMap[t.subject]||0)+1});
    const topSubj=Object.entries(subjMap).sort((a,b)=>b[1]-a[1])[0];
    const alta=tasks.filter(t=>t.priority==='Alta'&&t.status!=='Completada');
    if(overdue.length)sugs.push({icon:'🚨',text:`Tienes <b>${overdue.length}</b> tarea${overdue.length>1?'s':''} vencida${overdue.length>1?'s':''}. Actúa cuanto antes.`,color:'var(--red)'});
    if(upcoming.length)sugs.push({icon:'⏰',text:`Prioriza: <b>${upcoming[0].name}</b> vence en menos de 3 días.`,color:'var(--orange)'});
    if(alta.length)sugs.push({icon:'🔥',text:`Tienes <b>${alta.length}</b> tarea${alta.length>1?'s':''} de prioridad Alta pendiente${alta.length>1?'s':''}.`,color:'var(--red)'});
    if(thisWeekComp.length)sugs.push({icon:'🏆',text:`Esta semana completaste <b>${thisWeekComp.length}</b> tarea${thisWeekComp.length>1?'s':''}. ¡Bien hecho!`,color:'var(--green)'});
    if(topSubj)sugs.push({icon:'📚',text:`Tu materia con más tareas es <b>${escHtml(topSubj[0])}</b> (${topSubj[1]} tareas).`,color:'var(--cyan)'});
    if(!sugs.length)sugs.push({icon:'✅',text:'Todo en orden. ¡Sigue así!',color:'var(--green)'});
    el.innerHTML=sugs.map(s=>`<div style="display:flex;align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span style="font-size:20px">${s.icon}</span><p style="margin:0;font-size:13px;color:var(--muted)">${s.text}</p></div>`).join('');
  }
};
