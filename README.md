# Actividades interactivas: Computación en la nube

Doce actividades web autónomas para 1.º DAW, basadas en la unidad de Computación en la nube, el caso de Juniverse Studio y la presentación de Arquitecturas Cloud y Descentralizadas.

Abre `index.html` para entrar en **CloudLab**, el menú de actividades, o consulta `estadisticas.html` para ver tu progreso. Todas las actividades incluyen accesos al menú principal y a las estadísticas.

## Actividades

| Carpeta | Actividad | Formato | Tiempo estimado |
| --- | --- | --- | --- |
| `01_Mision_Juniverse` | Diseña la arquitectura de Juniverse con siete decisiones sobre modelos, servicios, Edge/Fog/Mist, copias y costes. | Simulación con puntuación y revisión | 20–25 min |
| `02_Atlas_de_Nubes` | Clasifica diez casos como nube pública, privada, híbrida o multinube. | Expedientes con retroalimentación | 15–20 min |
| `03_Matriz_de_Responsabilidad` | Completa 24 asignaciones de responsabilidad para IaaS, PaaS y SaaS. | Matriz interactiva por capas | 20–25 min |
| `04_Ruta_del_Dato` | Decide dónde procesar ocho escenarios: Mist, Edge, Fog o Cloud. | Simulación de rutas y latencia | 15–20 min |
| `05_Catalogo_de_Servicios` | Asigna doce peticiones a servicios de computación, backup, red, desarrollo, colaboración y más. | Mesa de ayuda con catálogo | 20–25 min |
| `06_Laboratorio_de_Costes` | Compara el coste total estimado durante 36 meses y defiende tres recomendaciones. | Simulador financiero con parámetros | 25–30 min |
| `07_Torre_de_Control` | Opera un lanzamiento de 24 h: autoescalado, CDN/Edge, segunda región y tope de gasto. | Sala de control con regiones animadas | 20–25 min |
| `08_Cableado_de_Planta` | Conecta ocho máquinas a Mist, Edge, Fog o Cloud arrastrando cables. | Taller de cableado con partículas | 15–20 min |
| `09_Plano_de_Arquitectura` | Coloca servicios en las salas del estudio según control, latencia y copias. | Plano arrastrable | 15–20 min |
| `10_Viaje_del_Paquete` | Reproduce el viaje de cuatro señales y comprueba si llegan dentro de tiempo. | Animación de latencia | 15–20 min |
| `11_Ciudad_en_Apagones` | Restaura edificios con equipos de escala, backup, identidad, borde o espera a SaaS. | Tablero nocturno de incidentes | 15–20 min |
| `12_Curva_de_Demanda` | Pinta capacidad por tramos sobre un pico de jugadores y compara desperdicio y cortes. | Gráfico vivo de elasticidad | 20–25 min |

Todas las actividades se ejecutan sin instalación, cuentas, dependencias de ejecución ni conexión externa. Cada carpeta tiene su propia página `index.html` y una guía breve. Los estilos, la navegación y el registro de progreso comunes están en `assets/`: conserva esa carpeta y la estructura del proyecto al distribuirlo.

## Navegación, diseño y accesibilidad

- Menú con tarjetas, duración, estado de cada actividad y filtros de pendientes/completadas.
- Tarjeta **Mi progreso y estadísticas**, disponible también desde la navegación de todas las pantallas.
- Botones para volver al menú y continuar a la siguiente actividad.
- Diseño adaptable a móvil, foco visible, enlaces para saltar al contenido y respeto a la preferencia de movimiento reducido.
- Selectores alternativos al arrastre en Cableado de planta y Plano de arquitectura; selector y botón para resolver el incidente activo en Ciudad en apagones.
- Plano de salas adaptable y cableado con desplazamiento horizontal para no comprimir los diagramas.

## Cómo se guarda y calcula el progreso

Los datos se guardan **solo en el navegador**, mediante `localStorage` (clave `cloud-lab.progress.v1`). No hay cuentas, analítica, cookies de seguimiento ni envío de respuestas. Se conservan hasta **300 intentos**; al superar el límite, se descartan los más antiguos. Al borrar los datos del navegador también se pierde el progreso.

- **Completadas:** actividades distintas con al menos un intento terminado, independientemente de la nota.
- **Intentos:** comienzos o resultados registrados, incluidos los intentos sin terminar. Abrir una página, por sí solo, no suma un intento.
- **Aciertos y errores:** respuestas de ejercicios corregibles, incluidos intentos parciales. La matriz cuenta sus 24 celdas, no solo sus 8 filas.
- **Mejor resultado:** porcentaje más alto de los intentos terminados de cada ejercicio corregible.
- **Costes:** registra los tres escenarios y su finalización, sin inventar una nota para las justificaciones abiertas. No se guardan los textos escritos.
- **Torre de control:** registra el índice de la simulación, separado del porcentaje de acierto.
- **Curva de demanda:** registra el cumplimiento de dos objetivos (cortes < 40 y desperdicio < 350); se muestra aparte de los aciertos.
- **Cableado y plano:** solo se completan al validar todas las asignaciones. Validar la misma configuración repetidamente no duplica el intento; cambiarla y validarla sí registra otro resultado.
- **Viaje del paquete:** cuenta el primer viaje de cada señal; se puede repetir para experimentar sin alterar la nota. El botón final permite iniciar otro intento completo.

Las estadísticas incluyen historial reciente y borrado con confirmación. Si el almacenamiento está bloqueado o lleno, la actividad sigue funcionando con datos temporales y muestra un aviso. El progreso se conserva, pero **no se restaura el punto exacto** de una actividad al salir: al volver, puedes iniciarla de nuevo.

### Uso local recomendado

Para compartir el progreso de forma fiable entre todas las páginas, utiliza GitHub Pages o un servidor estático local (los permisos de `file://` varían entre navegadores):

```sh
python -m http.server 3000
```

Abre `http://localhost:3000`. No se necesita compilación ni conexión a internet. Usa siempre el mismo navegador y dirección para acceder al mismo almacenamiento.

## Pruebas de desarrollo

Con Node.js 18 o posterior, sin instalar paquetes:

```sh
node --test tests/progress.test.cjs
```

Comprueba persistencia, puntuación, resultados parciales, deduplicación, reinicio, almacenamiento bloqueado o corrupto, límite de historial, enlaces locales y sintaxis de las actividades.

Para ejecutar además el recorrido completo de las 12 actividades en Chromium (Playwright es una dependencia **solo de pruebas**):

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
# Con el servidor local en marcha en otra terminal:
node tests/browser.cjs
```

El test usa `http://localhost:3000/` por defecto; acepta `BASE_URL` y, opcionalmente, `CHROMIUM_EXECUTABLE`. Comprueba los 85 aciertos posibles, las simulaciones, validaciones vacías, resultados duplicados, filtros, confirmación de borrado y vistas móviles. Las capturas se generan en `.cache/browser/` y no se versionan.

## Publicar todo el proyecto en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `actividades-cloud`).
2. Sube todo el contenido de esta carpeta a la raíz del repositorio, de forma que `index.html` quede en la raíz.
3. En el repositorio, abre **Settings → Pages** y elige **Deploy from a branch**.
4. Selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
5. GitHub Pages publicará automáticamente el menú principal y todas las actividades en sus subcarpetas.

No hace falta compilar ni ejecutar comandos. El archivo `.nojekyll` evita que GitHub Pages procese los archivos como un sitio Jekyll. Los nombres de las actividades y los casos son originales; los escenarios y cifras de costes son didácticos.

## Fluidez y navegación (revisión de rendimiento)

- La barra de navegación está incluida en el HTML de las **12 actividades**, también en Misión Juniverse. El enlace para volver al menú funciona incluso si JavaScript está desactivado o no llega a cargar. El reto 01 incluye además un enlace explícito junto al pie de la actividad.
- Los controles de costes y demanda agrupan sus cambios con `requestAnimationFrame`: como máximo una actualización por fotograma. Al validar o guardar, se aplica primero cualquier cambio pendiente para no puntuar con cifras antiguas.
- La cuadrícula y la curva de demanda estáticas se dibujan una sola vez. El cableado reutiliza sus nodos SVG y lee las posiciones antes de modificar el dibujo. Los movimientos de cables y fichas se agrupan por fotograma; las fichas usan `transform` en vez de cambiar `left/top` continuamente.
- La matriz actualiza solo la celda elegida, conservando el foco del teclado. Los botones del viaje del paquete tampoco se reconstruyen al cambiar de capa.
- El progreso se actualiza inmediatamente en memoria y sus escrituras en `localStorage` se agrupan durante 100 ms. Al abandonar u ocultar la página se fuerza el guardado pendiente. Consultar una página ya no reescribe todo el historial, y los resúmenes de estadísticas se reutilizan hasta que cambien los datos.
- Se han retirado el desenfoque de la barra fija y la animación de entrada de toda la actividad. El desplazamiento es inmediato, sin desplazamientos suaves globales que retrasen las interacciones.
- Torre de control reutiliza sus partículas y detiene su reloj automático en segundo plano. Los cables ya no mantienen animaciones infinitas. Las animaciones decorativas se pausan al ocultar la pestaña; el viaje del paquete respeta movimiento reducido y usa una transición visual más breve, sin cambiar sus latencias didácticas ni su corrección.
- Los enlaces a los recursos compartidos llevan una versión para que una publicación nueva no reutilice CSS o JavaScript antiguos de la caché. Al modificar esos recursos en futuras publicaciones, actualiza también esa versión en las páginas HTML.

Además del recorrido completo (`node tests/browser.cjs`), se pueden ejecutar las regresiones de rendimiento con el mismo servidor y Playwright:

```sh
node tests/performance.cjs
```

Esta prueba verifica navegación sin JavaScript en las 12 actividades, guardado al salir de inmediato, foco del teclado, pausa del reloj en segundo plano, arrastre real de cables, reutilización de nodos SVG y vistas móviles. Comprueba también dos ráfagas sintéticas: **240 eventos de entrada en una misma tarea → 1 actualización del gráfico y 0 reconstrucciones de cuadrícula**; **9 actualizaciones seguidas de progreso → 1 escritura en almacenamiento**. Son comprobaciones de trabajo evitado, no una promesa de FPS o velocidad de red en cualquier dispositivo.
