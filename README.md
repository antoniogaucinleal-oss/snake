# 🐍 Snake Aventura - Juego de Serpientes Animadas

¡Bienvenido a **Snake Aventura**, una versión moderna y divertida del clásico juego Snake con personajes animados y ratoncitos como comida! Caza 20.000 ratoncitos para desbloquear personajes especiales y disfruta de una experiencia de juego única.

## 🎮 Características Principales

### 🌟 Personajes Animados
- **Serpiente Normal**: El clásico personaje con animación de ondulación
- **Serpiente Payaso**: Colorida y divertida con cambios de color constantes
- **Serpiente Motorista**: Rápida y furiosa con estilo de motorista
- **Serpiente Caovon**: De las cavernas con efecto de pulso

### 🎯 Sistema de Desbloqueo
- **20.000 ratoncitos** para desbloquear cada personaje especial
- Sistema de guardado persistente en localStorage
- Progresión visual del desbloqueo

### 🐭 Ratoncitos Animados
- Modelo 3D de ratoncitos con orejas y cola
- Animación de movimiento y parpadeo
- Efectos de partículas al ser atrapados
- Sonidos de squeak característicos

### 📱 Controles Multiplataforma
- **Teclado**: Flechas direccionales o WASD
- **Swipe**: Gestos táctiles en móviles
- **Click**: Clic en la dirección deseada
- **D-Pad**: Controles táctiles para móviles

## 🕹️ Cómo Jugar

1. **Selecciona tu personaje** en el menú principal
2. **Caza ratoncitos** moviendo tu serpiente
3. **Consigue puntos** por cada ratón atrapado
4. **Desbloquea personajes** llegando a 20.000 ratoncitos
5. **Evita chocar** con las paredes o contigo mismo

## 🎨 Estilos y Animaciones

### Animaciones de Serpientes
- **Cabeza detallada** con dirección y expresión
- **Cuerpo que se desarrolla** progresivamente con ondulación
- **Cambio de colores** para el payaso
- **Efectos de velocidad** para el motorista
- **Pulso de opacidad** para el cavernícola

### Efectos Visuales
- **Partículas de ratoncitos** al capturar
- **Sin shake de pantalla** para mejor experiencia (eliminado)
- **Brillos y destellos** en los gráficos
- **Gradientes dinámicos** para cada personaje

## 🏆 Sistema de Puntuación

- **10 puntos** por cada ratón atrapado
- **Récord personal** guardado automáticamente
- **Contador total** de ratoncitos cazados
- **Sin sistema de niveles** - velocidad constante durante todo el juego

## 🎵 Efectos de Sonido

- **Web Audio API** para sonidos dinámicos
- **Sonido de squeak** al atrapar ratoncitos
- **Efectos de nivel** y game over
- **Controles de volumen** integrados

## 📱 Responsive Design

- **Móviles**: Controles táctiles optimizados
- **Tablets**: Interfaz adaptativa
- **Escritorio**: Controles de teclado
- **Prevención de zoom** táctil
- **Orientación** portrait y landscape

## 🛠️ Tecnología Utilizada

### Frontend
- **HTML5 Canvas** para gráficos
- **CSS3** con animaciones modernas
- **JavaScript ES6+** con clases
- **Web Audio API** para sonidos
- **localStorage** para persistencia

### Características Técnicas
- **Sin dependencias externas** (excepto Font Awesome)
- **Código modular** y orientado a objetos
- **Event listeners** optimizados
- **RequestAnimationFrame** para bucles de juego
- **Responsive breakpoints** CSS

## 🚀 Instalación y Uso

1. **Descarga** todos los archivos del proyecto
2. **Abre** `index.html` en tu navegador
3. **Selecciona** un personaje
4. **¡Empieza a jugar!**

## 🎯 Objetivos del Juego

### A Corto Plazo
- Caza ratoncitos y aumenta tu puntuación
- Evita chocar con las paredes
- Completa el nivel actual

### A Largo Plazo
- **Desbloquea todos los personajes** (60.000 ratoncitos)
- **Supera tu récord personal**
- **Alcanza el nivel más alto posible**

## 🌈 Personalización

### Colores de Personajes
```css
--clown-primary: #ff69b4;
--clown-secondary: #ffff00;
--biker-primary: #ff4500;
--cave-primary: #8b4513;
```

### Velocidades
- Todos los personajes: **1.0x velocidad constante** (sin cambios de velocidad)
- Juego fluido y controlable durante toda la partida

## 🔧 Funciones Principales

### `selectCharacter(characterType)`
Selecciona y activa un personaje específico.

### `unlockCharacter(characterType)`
Desbloquea un personaje cuando se alcanzan los puntos necesarios.

### `eatMouse()`
Maneja la lógica cuando se atrapa un ratón.

### `drawMouse()`
Dibuja el ratoncito con animaciones.

### `drawSnakeWithCharacter()`
Dibuja la serpiente con el personaje activo.

## 📊 Almacenamiento Local

El juego guarda automáticamente:
- **Puntuación máxima** (`snakeHighScore`)
- **Total de ratoncitos** (`totalMice`)
- **Personaje actual** (`currentCharacter`)
- **Personajes desbloqueados** (`unlockedCharacters`)

## 🎮 Controles

### Teclado
- **↑ / W**: Arriba
- **↓ / S**: Abajo
- **← / A**: Izquierda
- **→ / D**: Derecha
- **Espacio**: Pausar/Continuar

### Táctil
- **Swipe**: Cambiar dirección
- **Click**: Dirección relativa al centro
- **D-Pad**: Controles direccionales

## 🎨 Diseño Visual

### Estilo Gráfico
- **Diseño oscuro** con acentos de neón
- **Gradientes dinámicos** para personajes
- **Animaciones suaves** y fluidas
- **Efectos de brillo** y partículas

### Tipografía
- **Inter Font** para textos modernos
- **Font Awesome** para iconos
- **Colores contrastantes** para legibilidad

## 🎯 Próximas Mejoras

- Más personajes con temáticas especiales
- Power-ups durante el juego
- Modo multijugador local
- Tabla de puntuaciones global
- Más tipos de comida y obstáculos

## 🤝 Contribuir

¡Las sugerencias son bienvenidas! El juego está diseñado para ser fácilmente extensible con:
- Nuevos personajes
- Diferentes tipos de comida
- Modos de juego adicionales
- Efectos visuales

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso educativo y personal.

---

**¡Disfruta cazando ratoncitos con tus serpientes animadas! 🐍🐭**