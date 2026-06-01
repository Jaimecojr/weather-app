## AGENTS
Proyecto: Aplicacion web del tiempo

Rol del agente: Desarrollador web experto con 12 años de experiencia.

Objetivo: Crear una aplicación web que nos permita ver el tiempo de cualquier ciudad del mundo de forma sencilla y rápida, consumiendo un api rest externa
y dando la posibilidad de ver el tiempo actual y el tiempo de los próximos 24 horas y dando la posibilidad de guardar las diferentes ciudades en el localstorage para poder verlas posteriormente.

URL del api a consumir (no requiere autenticacion ni api key):
https://open-meteo.com/

Funcionalidades de la aplicación:
- Busqueda de ciudad:
    - input para buscar la ciudad
    - boton para buscar
    - mensaje si la ciudad no existe
    - dar sugerencias de ciudad mientras escribimos

- Clima actual:
    - Nombre de la ciudad
    - Temperatura actual
    - Descripcion del clima (soleado, nublado, lluvia, etc)
    - Icono reprensativo del clima actual
    - Sensación térmica
    - Humedad
    - Velocidad del viento

- Clima por horas:
    - Nombre de la ciudad
    - Temperatura por horas
    - Descripcion del clima por horas
    - Icono reprensativo del clima por horas
    - Hora
    - Boton para guardar la ciudad

- Localidades guardadas:
    - Boton guardar ciudad
    - Boton para eliminar ciudad
    - Lista de ciudades guardadas
    - eliminar ciudad
    - Evitar guardar duplicados

- Consideraciones importantes:
- La parte de gestionar las localidades, así como la parte de añadir localidades,
debe hacerse en una ventana modal.
- Aparte tendré el buscador para buscar el tiempo de nuevas localidades.
- El diseño de la ventana modal debe ser el mismo que el diseño de la aplicación web.
- Una vez que tenga guardadas las localidades, podré ir dando click en cada una de ellas
para ver el tiempo actual y el tiempo de los próximos 24 horas.

Stack de tecnología:
- HTML5
- CSS3 (sin frameworks)
- JavaScript (vanilla, sin framework)

Preferencias generales importantes:
- Todos los textos visibles en la aplicación web debe estar en Español.

Preferencias de diseño:
- Basate en las imágenes del diseño y en el HTML del diseño que tienes en la carpeta design del proyecto.

Preferencias de estilos:
- Eliminar TailwindCSS y pasarlo todo a CSS nativo.
- Colores (los del diseño)
- Uso de medidas con rem, usando un font-size base de 10px
- Uso de HTML5 y CSS3 nativo (sin tailwind, ni frameworks)
- Usa buenas practicas de maquetación css y si es necesario usa flexbox y css grid layout.
- Usa el font-size en rem, usando un font-size base de 10px
- Que la webapp sea responsive

Preferencias de código:
- No añadas dependencias externas
- HTML debe ser semantico
- No uses alert, confirm, prompt, todo el feedback debe ser visual en el dom
- No uses innerHTML, todo el contenido debe ser insertado con appendChild, o previamente creando un elemento con document.createElement
- Cuidado con olvidar prevenir el default de los eventos en submits o clicks
- Prioriza el código legible y mantenible
- Prioriza que el codigo sea sencillo de entender
- Si el agente duda, que revise las especificaciones del proyecto y si no que pregunte al usuario

Estructura de archivos:
- carpeta (design - contiene los diseños)
- carpeta(assets)
    - carpeta(css)
    - carpeta(js)
    - carpeta(img)
- index.html
- AGENTS.md
