En este manual se documenta el desarrollo del proyecto, detallando las tareas realizadas por cada integrante del equipo, la organización y distribución del trabajo a lo largo de cada semana y las diferencias entre la planificación inicial y el progreso real.

Además, se presentan las herramientas utilizadas durante el desarrollo, como entornos de desarrollo (IDE), linters y otras herramientas de apoyo, junto con la documentación y los recursos consultados para aprender y trabajar con las tecnologías empleadas.

# Herramientas Utilizadas
- IDE: [CLion](https://www.jetbrains.com/es-es/clion/) y [VSCode](https://code.visualstudio.com/).
- Formatters:
  - Clang-format: seguimos el [estilo de código del kernel de Linux](https://www.kernel.org/doc/html/v4.10/process/coding-style.html), utilizamos el siguiente [archivo](https://github.com/torvalds/linux/blob/master/.clang-format).
  - [cppcheck](https://cppcheck.sourceforge.io/) para revisiones estáticas de código.
- Linter: [cpplint](https://github.com/cpplint/cpplint).
- Documentación de C++:
  - [DevDocs](https://devdocs.io/cpp/)
  - [cppreference](https://cppreference.com/)
  - [StackOverflow](https://stackoverflow.com/questions): dudas puntuales
- Profiler﻿: para analizar la performance de la CPU desde la IDE.
- [TOML++](https://marzer.github.io/tomlplusplus/): para parsear el archivo config y la data del juego.
- [SDL2pp](https://github.com/libSDL2pp/libSDL2pp): para implementar el motor gráfico.
- [Qt](https://www.qt.io/development/tools/qt-creator-ide): para hacer el editor de mapas y el lobby.
- [Google Test](https://github.com/google/googletest): para testing.

# Responsabilidades por integrante
- **Avril Victoria Morfeo Zerbi:** encargada de manejar toda la información/lógica del juego del lado del servidor.
- **Lourdes Verónica Lier:** encargada en realizar el `Qt` del editor y la interfaz del juego pre-partida (lobby).
- **Melina Canal:** encargada en realizar la comunicación cliente-servidor mediante sockets y, a su vez, el manejo de concurrencia.
- **Sofía Alvarado Mudir:** encargada de implementar la interfaz gráfica, usando `SDL2pp`, y la lógica del microcontrolador del lado del cliente.

# Semana 1
Desde 13/10 al 20/10.
- **Avril Victoria Morfeo Zerbi:** implementación inicial de la entidad `Player` y definición de las principales clases lógicas del juego (`Map`, `World` y `GameLoop`), estableciendo las bases para la aparición (spawn) y el movimiento de los jugadores. Se planteó la lógica de las entidades `Bed` para gestionar los puntos de aparición de los jugadores dentro de `World`. Además, se implementó el archivo de configuración en formato TOML solicitado.
- **Lourdes Verónica Lier:** implementación inicial del mapa (`Map`), la vista del mapa (`MapView`), la ventana del editor(`EditorWindow`), el gestor de assets (`AssetsManager`) y el mundo del juego (`World`) mediante `Qt`. Se propuso que el editor edite por mapas dentro del mundo del juego (Granja, Interior de la casa, Pueblo y Cavernas). Además, se pudo realizar los archivos `asseth_path.h` y `resources.qrc` para obtener las rutas relativas de los assets a utilizar.
- **Melina Canal:** 
- **Sofía Alvarado Mudir:** implementación de la ventana gráfica mediante `SDL2pp`, incorporando el bucle principal para el procesamiento y la gestión de eventos. Se desarrolló la animación del personaje y se implementaron los controladores de movimiento.

### Dificultades
- 

# Semana 2
Desde 20/10 al 27/10.
- **Avril Victoria Morfeo Zerbi:** Se implementó el sistema de inventario/hotbar, incorporando la gestión de slots y la propiedad `maxStack` para controlar la cantidad máxima de elementos por pila. Además, se desarrolló la clase `Chest` para probar la abstracción de contenedores y se implementó la lógica de los comandos `SELECT_SLOT`, `MOVE_ITEM` y `USE_ITEM`, correspondientes a la selección de slots, el movimiento de elementos y su utilización. También se incorporó la configuración inicial del jugador, incluyendo sus herramientas básicas y la cantidad inicial de oro. Por último, se creó el archivo `game_data.toml` para centralizar la información y las propiedades de los elementos existentes en el juego.
- **Lourdes Verónica Lier:** implementación de `OptionsPanel` que simplifica a `EditorWindow`, se avanzó con las implementaciones de `Map`, `MapView`, `World` y `EditorWindow`. Se establece un tile que representa a una celda del mapa de tamaño 16, y se le agrega una segunda capa para poder ubicar objetos chicos o grandes encima del piso sin que este desaparezca.
- **Melina Canal:** 
- **Sofía Alvarado Mudir:** Se implementó la visualización del inventario/hotbar, incorporando las herramientas del jugador recibidas desde el servidor y representándolas gráficamente en sus respectivos slots. Además, se refactorizó el sistema de renderizado para utilizar el algoritmo del pintor mediante `render_in_z_order`, actualizando los gráficos a partir de la información procesada del snapshot del juego. Por último, se implementó el sistema de cámara para seguir al jugador local durante el desplazamiento por el mapa.

### Dificultades
- 

# Semana 3
Desde 27/10 al 03/11.
- **Avril Victoria Morfeo Zerbi:** Se implementó la gestión del tiempo de juego, incluyendo la duración de los días, las distintas velocidades y la emisión de eventos al alcanzar horarios específicos, con finalización automática de la jornada a las 2:00. También se desarrolló el sistema de vida y energía, incorporando el consumo de energía por acciones, las penalizaciones por niveles bajos y las consecuencias de quedar inconsciente, junto con la recuperación de atributos mediante el descanso. Se agregó la mecánica de finalización de jornada, que requiere la confirmación de todos los jugadores conectados o se activa automáticamente a las 2:00, así como cuando todos quedan inconscientes. Finalmente, se inició la lógica de cultivo con el tratamiento del suelo, permitiendo labrar únicamente dentro de la granja mediante el uso de la pala como requisito previo para cultivar.
- **Lourdes Verónica Lier:** 
    * Editor: implementación de `WordSerializer`, que convertirá una clase `World` en un archivo `.toml`, y viceversa; e implementación de `SpriteSheet`, que será el encargado de precargar todos los sprites para que al abrir un mapa se pueda ver todo su contenido próximo a editar. Esto simplifica a `OptionsPanel` y a `MapView`. Se avanzo con una refactorización del código. Se agregó una capa para el mapa llamada `Wall` que representa a las paredes, se agregó el `Borrar` y el zoom en `EditorWindow` y en `MapView`.
    * Lobby: implementación de `LobbyWindow`, se lo agrega al `main.cpp` del client para inicializar al lobby antes del juego. Y al seleccionar Un jugador o Multijugador se cierra el lobby y se abre el juego. También se declararon las clases `CustomizeWindow` y `SettingsWindow` para realizar sus acciones por separado. Sus definiciones serán declaradas próximamente.
- **Melina Canal:** 
- **Sofía Alvarado Mudir:** 

### Dificultades
- 

# Semana 4
Desde 03/11 al 10/11.
- **Avril Victoria Morfeo Zerbi:** Se completó la lógica de cultivos, implementando el comportamiento de las cuatro variedades disponibles, sus requisitos de riego, tiempos de crecimiento y regeneración de cosechas. Se incorporaron las notificaciones de necesidad de riego y el sistema de calidad de los productos, determinado por la rapidez del riego, la cosecha y la suerte, con sus respectivos multiplicadores de precio. También se desarrolló la recolección de cultivos, incluyendo la transferencia de productos al inventario del jugador. Por otra parte, se implementó la carga de mapas creados mediante el editor y se avanzó en el sistema de NPCs comerciantes, incorporando sus catálogos y operaciones de compra y venta según el tipo de comerciante.
- **Lourdes Verónica Lier:** 
    * Editor: Se agregan mapas definidos, se agrega la cantidad máxima de jugadores y se definen los portales en los mapas que lo llevan de un lugar a otro.
    * Lobby: 
        - Agrego una ventana donde se inserta el nombre de usuario.
        - Implemento `CustomizeWindow`, que muestra la pantalla de personalización del personaje.
        - Implemento `GamesWindow`, que muestra la pantalla del listado de partidas y los botones de "Crear partida" y "Unirse a una partida".
        - Implemento `CharacterOptions`, que carga y muestra las diferentes opciones para personalizar al jugador.
        - Implemento `CharacterRender`, que visualiza al jugador con todo lo seleccionado equipado.
        - Defino enums y estructuras para la definición de la apariencia del usuario dentro de `client/src/lobby/character/utils.h` y `client/src/lobby/player_appearance.h`.
        - Refactorizo `LobbyWindow`.
- **Melina Canal:** 
- **Sofía Alvarado Mudir:** 

### Dificultades
- 

# Semana 5
Desde 10/11 al 17/11.
- **Avril Victoria Morfeo Zerbi:** 
- **Lourdes Verónica Lier:** 
    * Editor: 
        - Se agregan portales faltantes y los mapas interiores según la cantidad de cabañas.
        - Se agregan colisiones al mapa.
        - Se agrega la capa de los NPCs.
        - Se agrega el pueblo al mundo.
        - Se agrega las cavernas con sus zonas de spawneo.
    * Lobby: implementación de `SettingsWindow`, se elimina el botón de "Customizar" del lobby y se reimplementa un nuevo flujo para el lobby.
- **Melina Canal:** 
- **Sofía Alvarado Mudir:** 

### Dificultades
- 

# Semana 6
Desde 17/11 al 24/11.
- **Avril Victoria Morfeo Zerbi:** 
- **Lourdes Verónica Lier:** 
    * Editor: 
        - Se rediseñan los mapas y se eliminan las colisiones del serializador.
        - Se agregan las propiedades de los tiles.
    * Lobby: se agregan opciones de customización en `CharacterOptions` y en `common/customization`, se agrega el listado de partidas, se refactoriza el código de estilo en el namespace `Style`.
- **Melina Canal:** 
- **Sofía Alvarado Mudir:** 

### Dificultades
- 

# Semana 7
Desde 24/11 al 01/12.
- **Avril Victoria Morfeo Zerbi:** 
- **Lourdes Verónica Lier:** 
- **Melina Canal:** 
- **Sofía Alvarado Mudir:** 

### Dificultades
- 