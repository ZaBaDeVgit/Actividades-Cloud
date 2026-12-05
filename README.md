# Actividades interactivas: Computación en la nube

Doce actividades web autónomas para 1.º DAW, basadas en la unidad de Computación en la nube, el caso de Juniverse Studio y la presentación de Arquitecturas Cloud y Descentralizadas.

Abre `index.html` de esta carpeta para ver el índice, o entra en cada actividad por separado.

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

Todas las actividades se ejecutan sin instalación, cuentas, dependencias ni conexión externa. Cada carpeta tiene su propia página `index.html` y una guía breve; se puede abrir directamente en el navegador.

## Publicar todo el proyecto en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `actividades-cloud`).
2. Sube todo el contenido de esta carpeta a la raíz del repositorio, de forma que `index.html` quede en la raíz.
3. En el repositorio, abre **Settings → Pages** y elige **Deploy from a branch**.
4. Selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
5. GitHub Pages publicará automáticamente el menú principal y todas las actividades en sus subcarpetas.

No hace falta compilar ni ejecutar comandos. El archivo `.nojekyll` evita que GitHub Pages procese los archivos como un sitio Jekyll. Los nombres de las actividades y los casos son originales; los escenarios y cifras de costes son didácticos.
