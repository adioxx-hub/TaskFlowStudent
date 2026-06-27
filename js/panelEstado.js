// Panel de Estado de Tareas — drag & drop entre columnas
const PanelEstado={
  dragStart(ev,id){
    ev.dataTransfer.setData('text/plain',id);
    ev.currentTarget.style.opacity='0.5';
    ev.currentTarget.style.transform='scale(0.97)';
  },
  dragEnd(ev){
    ev.currentTarget.style.opacity='';
    ev.currentTarget.style.transform='';
  },
  dragOver(ev){
    ev.preventDefault();
    ev.currentTarget.classList.add('drag-over');
  },
  dragLeave(ev){
    ev.currentTarget.classList.remove('drag-over');
  },
  drop(ev,status){
    ev.preventDefault();
    ev.currentTarget.classList.remove('drag-over');
    const id=ev.dataTransfer.getData('text/plain');
    const tasks=Storage.getTasks();
    const t=tasks.find(x=>x.id===id);
    if(t&&t.status!==status){
      t.status=status;
      Storage.saveTasks(tasks);
      Storage.addActivity(`Tarea "${t.name}" movida a: ${status}`);
      App.render();
      App.toast(`Estado actualizado: ${status}`);
    }
  }
};
// Alias de compatibilidad por si algún HTML antiguo lo referencia
const Kanban=PanelEstado;
