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


## Mejoras finales agregadas

- PWA instalable desde Edge/Chrome.
- Service Worker para funcionamiento offline básico.
- Favicon propio de TaskFlow Student.
- Botón de instalación en Ajustes.
- Reporte PDF con formato profesional.
- Modo claro/oscuro.
- Validaciones mejoradas al crear tareas.
- Preparado para GitHub Pages.
