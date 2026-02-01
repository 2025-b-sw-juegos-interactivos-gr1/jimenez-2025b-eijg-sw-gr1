# 🎮 SHOOTER VERTICAL SLICE - Babylon.js

## 📋 Examen 002: Implementación de "Vertical Slice" (Prototipo Jugable)
**Asignatura:** Desarrollo de Juegos Interactivos  
**Fecha:** Febrero 2026  
**Tecnología:** Babylon.js 6.x

---

## 🎯 Objetivo del Prototipo

Este proyecto es un **Vertical Slice** de un juego shooter en primera persona que demuestra las mecánicas fundamentales de disparo y combate contra enemigos. El enfoque principal es la **calidad sobre cantidad**, presentando un sistema sólido de:

- ✅ Sistema de disparo automático continuo con proyectiles ultra rápidos
- ✅ Enemigo 3D con modelo soldado.glb y sistema de salud
- ✅ Sistema de sprint para movimiento táctico
- ✅ Spawn aleatorio del enemigo en posiciones válidas
- ✅ Sistema de puntuación y feedback visual
- ✅ Controles FPS fluidos con colisiones realistas
- ✅ Entorno 3D con texturas y obstáculos

---

## 🚀 Cómo Ejecutar el Prototipo

### Opción 1: Servidor Local Simple (Recomendado)

1. Asegúrate de tener Python instalado
2. Abre una terminal en la carpeta `examen-02`
3. Ejecuta uno de estos comandos:

**Python 3:**
```bash
python -m http.server 8000
```

**Python 2:**
```bash
python -m SimpleHTTPServer 8000
```

4. Abre tu navegador y ve a: `http://localhost:8000`

### Opción 2: Live Server (VS Code)

1. Instala la extensión "Live Server" en VS Code
2. Click derecho en `index.html`
3. Selecciona "Open with Live Server"

### Opción 3: Otros Servidores

- **Node.js:** `npx http-server -p 8000`
- **PHP:** `php -S localhost:8000`

> ⚠️ **IMPORTANTE:** No abrir el archivo HTML directamente (file:///) porque Babylon.js requiere un servidor HTTP.

---

## 🎮 Controles

| Acción | Control |
|--------|---------|
| **Mover** | W, A, S, D |
| **Correr (Sprint)** | SHIFT + WASD |
| **Mirar** | Mouse |
| **Disparar** | ESPACIO (mantener presionado para fuego continuo) |

---

## 🏗️ Arquitectura Técnica

### Patrón Singleton: GameManager

```javascript
class GameManager {
    constructor() {
        if (GameManager.instance) {
            return GameManager.instance;
        }
        GameManager.instance = this;
        // ... gestión centralizada
    }
}
```

**Justificación:** El `GameManager` implementa el patrón Singleton para garantizar una única instancia que coordine todos los sistemas del juego (puntuación, spawning de enemigos, gestión de balas). Esto evita duplicación de lógica y facilita la comunicación entre componentes.

### Sistema de Clases OOP

El juego está estructurado en 4 clases principales:

1. **GameManager** - Orquestador principal (Singleton)
2. **Player** - Sistema de movimiento FPS y disparo
3. **Enemy** - Sistema de salud con feedback visual
4. **Bullet** - Física de proyectiles y detección de colisiones

### Desafío Técnico Resuelto: Sistema de Colisiones y Movimiento

**Problema 1:** Babylon.js no tiene un sistema built-in simple para colisiones entre proyectiles y enemigos personalizados.

**Solución Implementada:**

```javascript
checkCollisions() {
    const enemy = this.gameManager.enemy;
    if (!enemy || !enemy.isAlive) return;

    const distance = BABYLON.Vector3.Distance(
        this.mesh.position,
        enemy.mesh.position
    );

    if (distance < 1.0) { // Radio de colisión ajustado
        enemy.takeDamage(this.damage);
        this.shouldDestroy = true;
    }
}
```

Implementé un sistema de **detección por distancia euclidiana** que se ejecuta en cada frame del `update()` de la bala. Es eficiente y predecible.

**Problema 2:** El movimiento manual con WASD no respetaba colisiones con paredes y obstáculos.

**Solución Implementada:**

Utilicé el sistema de colisiones integrado de Babylon.js configurando las teclas directamente en la cámara:

```javascript
this.camera.keysUp = [87];    // W
this.camera.keysDown = [83];  // S
this.camera.keysLeft = [65];  // A
this.camera.keysRight = [68]; // D
this.camera.checkCollisions = true;
this.camera.ellipsoid = new BABYLON.Vector3(0.5, 1, 0.5);
```

Esto permite que el motor maneje automáticamente las colisiones sin código adicional.

---

## 🎨 Conexión con el Diseño (MDA Framework)

### Mecánicas (Mechanics)
- **Disparo automático continuo:** Mantener ESPACIO para fuego continuo, cooldown de 0.3s
- **Sistema de daño:** 25 de daño por bala, enemigo con 100 de salud (4 disparos para eliminar)
- **Movimiento FPS:** Velocidad normal 0.5 unidades/seg, sprint 1.2 unidades/seg (2.4x más rápido)
- **Proyectiles ultra rápidos:** 150 unidades/seg, llegada casi instantánea al objetivo
- **Spawn aleatorio:** El enemigo aparece en posiciones aleatorias válidas evitando obstáculos

### Dinámicas (Dynamics)
- **Gestión de movilidad:** Decidir cuándo usar sprint (SHIFT) para esquivar o acercarse
- **Decisión táctica:** Mantener disparo continuo vs. movimiento estratégico
- **Feedback inmediato:** Flash visual en HUD al impactar (sin alterar textura del modelo)
- **Búsqueda activa:** El enemigo cambia de posición en cada respawn, añade variedad

### Estéticas (Aesthetics)
- **Sensación de acción:** Disparos ultra rápidos tipo balas trazadoras con trails luminosos
- **Realismo visual:** Modelo 3D del soldado con textura realista del suelo
- **Inmersión:** Sistema de colisiones sólido que impide atravesar paredes
- **Satisfacción:** Animación de muerte del enemigo y mensajes de victoria

---

## 📦 Características Implementadas

### ✅ Sistema de Disparo Avanzado
- Disparo automático continuo (mantener ESPACIO)
- Proyectiles ultra rápidos (150 unidades/seg) como balas reales
- Balas visualizadas como puntos luminosos con trail brillante
- Cooldown de 0.3 segundos entre disparos
- Detección de colisiones por distancia euclidiana

### ✅ Sistema de Enemigos con Modelo 3D
- Modelo 3D soldado.glb cargado con SceneLoader
- Salud de 100 puntos mostrada en HUD
- Sistema de spawn aleatorio en posiciones válidas
- Evita aparecer cerca de obstáculos y jugador
- Animación de muerte con escalado
- Respawn automático en nueva posición tras 2 segundos
- Mantiene textura original (no cambia de color al recibir daño)

### ✅ Sistema de Movimiento y Controles
- Movimiento WASD con sistema de colisiones integrado
- Sprint con SHIFT (2.4x velocidad normal)
- Control de cámara FPS con mouse
- Colisiones realistas con paredes y obstáculos
- Gravedad aplicada al jugador

### ✅ Sistema de UI/HUD
- Contador de enemigos eliminados
- Barra de salud del enemigo en tiempo real
- Instrucciones en pantalla con controles actualizados
- Mensaje de victoria al eliminar enemigos
- Flash visual en HUD al impactar (sin alterar modelo)

### ✅ Entorno 3D Profesional
- Suelo con textura realista (suelo.avif) repetida 25x25
- Escenario cerrado con paredes colisionables
- 3 obstáculos decorativos estratégicamente ubicados
- Iluminación hemisférica y direccional
- Paredes y obstáculos con colisiones activas

---

## 🔍 Reflexión Crítica: GDD vs. Implementación

### ¿Qué funcionó del documento?
- La definición clara de mecánicas (disparar, recibir daño) facilitó la implementación
- El enfoque en un "single scenario" evitó sobrecarga de features

### ¿Qué cambió al programar?

**Cambio 1: Modelo de Enemigo**
- **Original:** Pensaba usar formas geométricas simples (cápsula)
- **Realidad:** Implementé carga de modelo 3D soldado.glb con SceneLoader
- **Razón:** Mayor realismo visual y mejor presentación del vertical slice

**Cambio 2: Sistema de Movimiento**
- **Original:** Movimiento manual calculado en cada frame
- **Realidad:** Sistema de colisiones integrado de Babylon.js
- **Razón:** Más robusto, eficiente y evita bugs de atravesar paredes

**Cambio 3: Mecánica de Disparo**
- **Original:** Disparo único por clic
- **Realidad:** Disparo automático continuo al mantener ESPACIO
- **Razón:** Más dinámico y similar a shooters modernos, mejor experiencia de juego

**Cambio 4: Spawn del Enemigo**
- **Original:** Posición fija en el respawn
- **Realidad:** Sistema de spawn aleatorio con validación de posiciones
- **Razón:** Añade variedad y rejugabilidad al prototipo

**Cambio 5: Velocidad de Proyectiles**
- **Original:** Proyectiles lentos para mejor visualización
- **Realidad:** Balas ultra rápidas (150 unidades/seg) tipo realista
- **Razón:** Mayor sensación de acción e inmediatez en el combate

---

## 📊 Estructura de Archivos

```
examen-02/
│
├── index.html          # Documento HTML principal con canvas y UI
├── game.js             # Lógica completa del juego (clases y sistemas)
├── soldado.glb         # Modelo 3D del enemigo
├── suelo.avif          # Textura del suelo
└── README.md           # Esta documentación
```

---

## 🛠️ Tecnologías Utilizadas

- **Babylon.js 6.x** - Motor de renderizado 3D WebGL
- **JavaScript ES6+** - Clases, arrow functions, async/await
- **HTML5 Canvas** - Renderizado de gráficos
- **CSS3** - UI, animaciones y efectos visuales
- **GLB/GLTF** - Formato de modelos 3D (soldado.glb)
- **AVIF** - Formato de imagen moderno para texturas

---

## 📹 Para el Video de Presentación

### Puntos a Cubrir:

1. **Demostración (Gameplay)**
   - Mostrar movimiento con WASD y sprint con SHIFT
   - Disparar al enemigo con fuego automático (mantener ESPACIO)
   - Mostrar feedback visual (flash en HUD)
   - Eliminar al enemigo y mostrar respawn en posición aleatoria
   - Demostrar colisiones con paredes y obstáculos
   - Mostrar las balas ultra rápidas como puntos luminosos

2. **Explicación Técnica (Code Review)**
   - Mostrar el patrón Singleton en `GameManager`
   - Explicar el sistema de spawn aleatorio en `getRandomSpawnPosition()`
   - Mostrar el sistema de colisiones integrado en `Player.createCamera()`
   - Explicar la carga del modelo 3D con `SceneLoader.ImportMesh()`
   - Demostrar el disparo continuo en `Player.update()` y `setupInput()`

3. **Conexión con el Diseño**
   - Explicar cómo el sprint genera decisiones tácticas (Dinámica)
   - Cómo las balas ultra rápidas generan sensación de acción (Estética)
   - El spawn aleatorio añade rejugabilidad (Mecánica)

4. **Justificación MDA**
   - Ver sección "Conexión con el Diseño (MDA Framework)" arriba

---

## 🎓 Conclusión

Este vertical slice demuestra que:
- ✅ La mecánica de disparo automático es técnicamente viable y satisfactoria
- ✅ El sistema de colisiones integrado es robusto y previene atravesar geometría
- ✅ El modelo 3D y texturas aportan profesionalismo visual al prototipo
- ✅ El spawn aleatorio añade variedad y rejugabilidad
- ✅ El sistema de sprint ofrece opciones tácticas al jugador
- ✅ La arquitectura OOP con Singleton es escalable y mantenible
- ✅ El prototipo es **jugable, divertido y visualmente atractivo**

**Listo para presentar a stakeholders como prueba de concepto sólida.**

---

## 👤 Autor
**Edison Jiménez** - GR1SW  
Escuela Politécnica Nacional  
Febrero 2026
