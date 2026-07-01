const Users={
  init(){return !!this.getCurrent()},
  getAll(){return Storage.getUsers()},
  saveAll(users){return Storage.saveUsers(users)},
  normalizeEmail(e=''){return String(e).trim().toLowerCase()},
  normalizeUser(u=''){return String(u).trim().toLowerCase()},
  getCurrent(){const s=Storage.getSession();if(!s||!s.userId)return null;return this.getAll().find(u=>u.id===s.userId)||null},
  getInitials(n='?'){return String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join('')||'?'},
  avatarHTML(u,size=42){if(u?.avatar)return`<div class="avatar" style="width:${size}px;height:${size}px"><img src="${u.avatar}" style="width:100%;height:100%;object-fit:cover"></div>`;return`<div class="avatar" style="width:${size}px;height:${size}px">${this.getInitials(u?.fullName||'?')}</div>`},
  register(d){
    const fullName=String(d.fullName||'').trim();
    const email=this.normalizeEmail(d.email);
    const username=this.normalizeUser(d.username);
    const password=String(d.password||'');
    if(!fullName)throw new Error('El nombre es requerido.');
    if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Escribe un correo válido.');
    if(!username)throw new Error('El nombre de usuario es requerido.');
    if(password.length<6)throw new Error('La contraseña debe tener mínimo 6 caracteres.');
    const us=this.getAll();
    if(us.some(u=>this.normalizeEmail(u.email)===email))throw new Error('Ese correo ya está registrado.');
    if(us.some(u=>this.normalizeUser(u.username)===username))throw new Error('Ese nombre de usuario ya existe.');
    const u={id:uid(),avatar:'',createdAt:new Date().toISOString(),fullName,email,username,role:d.role||'Estudiante',password};
    us.push(u);
    if(!this.saveAll(us))throw new Error('No se pudo guardar el usuario.');
    Storage.addActivity(`Nuevo usuario registrado: ${u.fullName}`);
    return u;
  },
  login(login,pass){
    const key=String(login||'').trim().toLowerCase();
    const u=this.getAll().find(u=>(this.normalizeEmail(u.email)===key||this.normalizeUser(u.username)===key)&&String(u.password)===String(pass||''));
    if(!u)throw new Error('Usuario o contraseña incorrectos.');
    Storage.saveSession({userId:u.id,at:new Date().toISOString()});
    Storage.addActivity(`Inicio de sesión: ${u.fullName}`);
    return u;
  },
  logout(){const u=this.getCurrent();if(u)Storage.addActivity(`Cierre de sesión: ${u.fullName}`);Storage.saveSession(null)},
  updateCurrent(d){const c=this.getCurrent();if(!c)return null;const patch={...d};if(patch.email)patch.email=this.normalizeEmail(patch.email);if(patch.username)patch.username=this.normalizeUser(patch.username);this.saveAll(this.getAll().map(u=>u.id===c.id?{...u,...patch}:u));return this.getCurrent()}
};
