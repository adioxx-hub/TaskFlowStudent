const Calendar={
  current:new Date(),
  goToToday(){this.current=new Date();this.render()},
  prev(){this.current.setMonth(this.current.getMonth()-1);this.render()},
  next(){this.current.setMonth(this.current.getMonth()+1);this.render()},
  prevYear(){this.current.setFullYear(this.current.getFullYear()-1);this.render()},
  nextYear(){this.current.setFullYear(this.current.getFullYear()+1);this.render()},
  render(){
    const el=document.getElementById('calendarContainer');
    if(!el)return;
    const y=this.current.getFullYear(),m=this.current.getMonth();
    const first=new Date(y,m,1),start=first.getDay();
    const daysIn=new Date(y,m+1,0).getDate(),prevDays=new Date(y,m,0).getDate();
    const tasks=Storage.getTasks();
    const monthName=this.current.toLocaleDateString('es-MX',{month:'long',year:'numeric'});
    const today=new Date().toISOString().slice(0,10);
    let html=`<div class="cal-header">
      <button class="btn-ghost" onclick="Calendar.prevYear()" title="Año anterior">«</button>
      <button class="btn-ghost" onclick="Calendar.prev()" title="Mes anterior">‹</button>
      <h2 style="text-transform:capitalize;margin:0">${monthName}</h2>
      <button class="btn-ghost" onclick="Calendar.next()" title="Mes siguiente">›</button>
      <button class="btn-ghost" onclick="Calendar.nextYear()" title="Año siguiente">»</button>
      <button class="btn-ghost btn-sm" onclick="Calendar.goToToday()" style="margin-left:8px">Hoy</button>
    </div>`;
    html+=`<div class="cal-grid">${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'].map(d=>`<div class="cal-day-name">${d}</div>`).join('')}`;
    for(let i=0;i<42;i++){
      const day=i-start+1;
      let d,muted=false;
      if(day<1){d=prevDays+day;muted=true}
      else if(day>daysIn){d=day-daysIn;muted=true}
      else d=day;
      const dateStr=muted?'':`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayTasks=dateStr?tasks.filter(t=>t.due===dateStr):[];
      const isToday=dateStr===today;
      html+=`<div class="cal-day ${muted?'muted':''} ${isToday?'today':''}" onclick="${dateStr?`App.openTaskModal(null,'${dateStr}')`:''}">
        <b>${d}</b>
        ${dayTasks.slice(0,3).map(t=>{
          const isOverdue=t.due<today&&t.status!=='Completada';
          const isDone=t.status==='Completada';
          const color=isDone?'rgba(44,255,135,.22)':isOverdue?'rgba(255,75,92,.25)':'rgba(139,53,255,.22)';
          const border=isDone?'var(--green)':isOverdue?'var(--red)':'var(--purple)';
          return `<div class="cal-task" style="background:${color};border-left:3px solid ${border}" title="${escHtml(t.name)}">${escHtml(t.name)}</div>`;
        }).join('')}
        ${dayTasks.length>3?`<div style="font-size:10px;color:var(--muted);margin-top:3px">+${dayTasks.length-3} más</div>`:''}
      </div>`;
    }
    html+='</div>';
    // Legend
    html+=`<div style="display:flex;gap:18px;margin-top:14px;flex-wrap:wrap;font-size:12px;color:var(--muted)">
      <span><span style="display:inline-block;width:12px;height:12px;background:rgba(139,53,255,.22);border-left:3px solid var(--purple);border-radius:3px;margin-right:5px;vertical-align:middle"></span>Pendiente / En proceso</span>
      <span><span style="display:inline-block;width:12px;height:12px;background:rgba(44,255,135,.22);border-left:3px solid var(--green);border-radius:3px;margin-right:5px;vertical-align:middle"></span>Completada</span>
      <span><span style="display:inline-block;width:12px;height:12px;background:rgba(255,75,92,.25);border-left:3px solid var(--red);border-radius:3px;margin-right:5px;vertical-align:middle"></span>Vencida</span>
    </div>`;
    el.innerHTML=html;
  }
};
