# TaskFlow Student

Aplicación web de gestión académica profesional. Diseño futurista estilo glassmorphism, funciona 100% en el navegador sin servidor.

## ¿Qué es TaskFlow Student?

TaskFlow Student es una herramienta diseñada para ayudar a estudiantes a organizar sus tareas, materias y metas académicas desde el navegador, sin necesidad de instalación ni conexión a internet.

## Funciones principales

- **Autenticación**: Registro, inicio y cierre de sesión con LocalStorage. Edición de perfil y foto.
- **Tareas CRUD**: Crear, editar, duplicar, completar y eliminar tareas con prioridad, estado, fecha y materia.
- **Panel de Estado**: Vista de columnas (Pendiente / En proceso / Completada) con arrastrar y soltar.
- **Calendario**: Navegación por mes y año. Vista de tareas por día con colores según estado.
- **Tareas vencidas**: Sección dedicada con alerta visual y contador.
- **Entregas futuras**: Lista ordenada por fecha de entrega.
- **Estadísticas**: Gráficas de prioridad, estado, materia y productividad semanal.
- **Materias**: Registro con nombre, profesor, aula, color y notas.
- **Papelera**: Recuperar o eliminar definitivamente tareas borradas.
- **Administración**: Panel con usuarios, totales, y historial de actividad.
- **Sugerencias inteligentes**: Recomendaciones automáticas según el estado de tus tareas.
- **Notificaciones**: Alertas de tareas vencidas y próximas.
- **Notas**: Área de texto libre para apuntes.
- **Tema claro/oscuro**: Cambio de tema guardado en LocalStorage.
- **Exportación**: JSON, CSV y PDF. Importación de respaldo JSON.
- **Responsive**: Compatible con celular, tablet y escritorio.

## Cómo abrir el proyecto

1. Descarga o clona esta carpeta.
2. Abre el archivo `index.html` directamente en Chrome, Edge, Firefox u Opera.
3. No requiere servidor ni instalación.

## Publicar en GitHub Pages

1. Sube la carpeta completa a un repositorio de GitHub.
2. Ve a **Settings → Pages**.
3. En **Source**, selecciona la rama `main` y la carpeta raíz `/`.
4. Guarda y espera unos segundos. Tu aplicación estará disponible en `https://tuusuario.github.io/tu-repositorio/`.

## Estructura de archivos

```
index.html          → Interfaz principal
css/styles.css      → Estilos (tema oscuro y claro)
js/storage.js       → Gestión de LocalStorage
js/users.js         → Sistema de usuarios
js/panelEstado.js   → Panel de Estado con drag & drop
js/calendar.js      → Calendario interactivo
js/dashboard.js     → Reloj, bienvenida y sugerencias
js/app.js           → Lógica principal de la aplicación
```


## Corrección de guardado

Esta versión corrige el registro de tareas, el guardado de usuarios registrados, materias y la edición de la hora de entrega. Unifica las claves de LocalStorage con prefijo taskflow_, conserva compatibilidad con datos antiguos y actualiza el Service Worker para evitar que el navegador conserve archivos anteriores en caché.


## Corrección anti-loader

Esta versión evita que la pantalla de carga se quede bloqueada si algún archivo tarda o si el navegador conserva caché anterior. También desactiva el registro del Service Worker al abrir el proyecto como archivo local (`file://`).


## Versión final revisada

- Corrección del contexto `this` al envolver `App.render()` y `App.showSection()`.
- Claves estables de LocalStorage: `taskflow_tasks`, `taskflow_users`, `taskflow_current_user`, `taskflow_subjects`, `taskflow_settings`, `taskflow_trash`, `taskflow_notifications` y `taskflow_activity`.
- Exportación JSON completa con tareas, usuarios, materias, configuración, papelera, notificaciones, actividad y notas.
- Protección del loader para evitar que se quede cargando.
- Service Worker actualizado a `taskflow-student-final-v20`.


## Corrección de tema

Esta versión corrige el cambio entre tema claro y tema oscuro. El selector de tema ahora aplica el cambio de forma inmediata y también lo guarda en LocalStorage al presionar “Guardar configuración”.


## Instalar como aplicación

Para que aparezca la opción de instalar como app, abre el proyecto desde GitHub Pages usando HTTPS. No aparece cuando se abre como archivo local (`file://`).

En Edge:
1. Abre el enlace publicado en GitHub Pages.
2. Presiona Ctrl + F5.
3. Usa el botón “Instalar app” dentro de TaskFlow Student.
4. También puedes usar el menú de tres puntos (...) → Apps → Instalar este sitio como una aplicación.

Esta versión incluye iconos PNG de 192x192 y 512x512 para mejorar la compatibilidad PWA.
