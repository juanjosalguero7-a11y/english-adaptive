# EVOLVE

EVOLVE es la nueva etapa del proyecto English Adaptive. Conserva el motor de aprendizaje de inglés y amplía la aplicación hacia un sistema de desarrollo personal multidimensional.

## Estado de implementación

- **Conservado:** curso de inglés, diagnóstico A1–C1, práctica adaptativa, evidencias de comprensión y transferencia, XP, logros, compañero y mundo 3D.
- **Añadido:** identidad EVOLVE, navegación por ámbitos y cuatro áreas iniciales: aprendizaje y pensamiento, comunicación, bienestar y hábitos, trabajo y proyectos.
- **Funcional ahora:** cada ámbito permite registrar una autoevaluación inicial de 1–5 y un objetivo concreto; los datos se guardan localmente en el dispositivo.
- **Privacidad:** sin cuenta, sin servidor y sin API de pago. La valoración es una referencia subjetiva, no una evaluación clínica ni una medición objetiva de capacidad.
- **Pendiente:** retos verificables por ámbito, evaluación basada en evidencias, adaptación transversal, progresión de habilidades, recompensas compartidas y expansión del mundo 3D.

La evolución de una habilidad no se dará por demostrada solo por una puntuación autodeclarada. El diseño debe combinar práctica, resultados observables, retención y transferencia.

---

# English Adaptive

Una aplicación web progresiva (PWA) para aprender inglés mediante un recorrido de lecciones y práctica adaptativa.

## Experiencia de aprendizaje

- **Ruta de curso:** cuatro unidades iniciales (Remember, Stop, Want y Forget), con 11 lecciones, prácticas y retos de unidad.
- **Lecciones guiadas:** cada sesión comienza con una explicación breve y ejemplos contrastivos antes de practicar.
- **Actividades variadas:** elección de significado, respuesta escrita y construcción de frases mediante un banco de palabras.
- **Comprensión:** después de responder, se comprueba si el alumno puede justificar la estructura elegida.
- **Transferencia:** una segunda actividad pide aplicar la regla en un contexto diferente.
- **Progresión:** las lecciones se desbloquean en orden; los retos cierran cada unidad.
- **Diagnóstico inicial:** 20 preguntas de A1 a C1 para estimar un punto de partida y obtener un perfil por gramática, vocabulario, comprensión y comunicación.
- **Banco por niveles:** 42 ejercicios nuevos (siete por nivel A1, catorce en A2 y siete por cada nivel B1–C1, con producción escrita y escucha mediante voz sintética del dispositivo), además del bloque gramatical inicial.
- **Mapa de progreso:** cinco regiones A1–C1, con una zona de trabajo y una frontera siguiente según el diagnóstico y la evidencia acumulada.
- **Perfil de dominio:** separa señales iniciales del diagnóstico de resultados obtenidos en prácticas repetidas; distingue puntos fuertes, áreas en consolidación y posibles brechas.
- **Práctica adaptativa:** prioriza ejercicios aún no realizados de la zona elegida y, después, refuerza las habilidades con más errores recientes.
- **Retención:** cada respuesta programa una revisión según acierto y seguridad declarada.
- **Motivación:** objetivo diario, reto especial rotatorio por área, rachas, XP, niveles y medallas.
- **Compañero evolutivo:** una criatura cambia de etapa al acumular ejercicios distintos resueltos correctamente; repetir una pregunta no acelera su evolución.
- **Evolución:** estadísticas por habilidad, comprensión y transferencia.

## Adaptación pedagógica

La app no mide únicamente si una respuesta es correcta. Mantiene evidencias separadas de:

1. Reconocimiento de la estructura.
2. Identificación de la regla.
3. Comprensión de por qué se usa.
4. Transferencia a una frase nueva.
5. Retención mediante repasos.

El mapa usa el nivel del diagnóstico solo como hipótesis de partida. La región A2 contiene catorce actividades y las demás siete; el contador registra actividades distintas y el dominio provisional exige aciertos, comprensión y transferencia. La app abre una prueba de frontera del nivel siguiente, pero no declara dominio por una única prueba.

La cobertura todavía es limitada: cinco dimensiones y una distribución desigual de actividades no bastan para certificar un nivel MCER completo. Las respuestas escritas se validan con variantes predefinidas y la escucha usa voz sintética del dispositivo; no hay todavía corrección semántica con IA ni evaluación oral.

## EVOLVE: progresión multidimensional

La pestaña Ámbitos incluye cuatro rutas de desarrollo con tres misiones iniciales por ruta. Cada misión solicita un resultado concreto y una reflexión antes de registrar la actividad. El sistema concede 20 XP por registro, mantiene niveles globales y por ámbito, calcula días activos y conserva un historial exportable. Los retos pueden repetirse en días distintos. La actividad de inglés se muestra como contexto informativo y se lee desde el almacenamiento existente, sin sobrescribirlo.

La progresión no debe interpretarse como una medida objetiva de inteligencia, salud, capacidad profesional o dominio lingüístico. El XP representa actividad registrada, no una prueba independiente de calidad.

## Privacidad y almacenamiento

- El progreso se guarda localmente en el navegador mediante localStorage.
- No requiere cuenta, servidor propio ni API de pago.
- El service worker permite cargar la aplicación sin conexión después de la primera visita.
- El progreso no se sincroniza automáticamente entre dispositivos. Se puede exportar desde la pantalla de evolución.

## Ejecutar en local

Al ser una PWA estática con módulos JavaScript, sirve la carpeta desde un servidor HTTP local:

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000 en el navegador.

## Pruebas

```bash
npm test
```

Las pruebas comprueban el motor de evidencias, la estructura del curso, las referencias entre lecciones y ejercicios, y la integridad básica de la interfaz.

## Despliegue

El repositorio está preparado para GitHub Pages:

https://juanjosalguero7-a11y.github.io/english-adaptive/

## Límites actuales

- La corrección de respuestas escritas utiliza variantes aceptadas explícitas; no interpreta cualquier frase mediante un modelo de lenguaje.
- La comprensión se evalúa con opciones estructuradas, no mediante análisis semántico libre.
- El diagnóstico es orientativo: 20 preguntas no equivalen a una certificación MCER ni bastan para determinar con precisión el nivel oral y escrito.
- El banco A1–C1 es una primera capa de práctica, no un curso completo de todos los contenidos de cada nivel.
- Las explicaciones escritas se guardan, pero no se califican semánticamente con IA.
- El progreso permanece en el dispositivo donde se utiliza la app.

La biblioteca contiene 42 actividades adaptativas distribuidas entre A1 y C1, con una ampliación específica de contextos A2 y comprobaciones de transferencia graduadas por nivel. La transferencia gramatical se calibra por nivel para no presentar una tarea avanzada a quien está consolidando A2.


## Retos y compañero

El reto especial cambia cada día y pide dos actividades distintas correctas de un área concreta. Su recompensa se concede una sola vez al día. El compañero evoluciona al demostrar aciertos en ejercicios distintos, no por repetir intentos ni por acumular XP. Ambos sistemas funcionan localmente y conservan el progreso existente.


## Escenario 3D y experiencia de juego

- La pantalla de inicio incorpora un escenario de aventura con capas, islas flotantes, compañero evolutivo y animación.
- El mapa de regiones se renderiza también mediante WebGL nativo, sin bibliotecas externas ni servicios de pago. Incluye islas low-poly, montañas, nubes, luces y movimiento de cámara por puntero.
- Si el dispositivo no ofrece WebGL, permanece disponible la representación visual CSS de respaldo.
- El renderizador y sus estilos se incluyen en la caché del service worker para el uso sin conexión.
- El movimiento respeta la preferencia del sistema para reducir animaciones.
