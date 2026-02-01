# C. Arquitectura Técnica (Ingeniería de Software)

## 1. Diseño de la Solución Técnica

El sistema está diseñado siguiendo una arquitectura orientada a componentes y eventos (propia del motor Godot), separando la simulación física, la lógica educativa y la interfaz de usuario en capas independientes.

---

### Capa Core (Núcleo del Sistema)

- **DisasterManager**: Singleton (Autoload) que controla el "Reloj del Desastre", la intensidad de los sismos y la gestión global de la partida.
- **MetricsLogger**: Sistema encargado de recopilar datos del jugador (vidas salvadas, tiempo de reacción) para generar el reporte educativo (Analytics).
- **GameLoop**: Gestiona las fases del juego (Prevención → Alerta → Sismo → Recuperación).

---

### Capa Simulation (Lógica de Desastres)

- **BuildingSystem**: Gestiona la integridad estructural de los edificios basada en fórmulas matemáticas (Norma NEC-15).
- **SeismicSensor**: Detecta el inicio del evento y emite señales globales a los sistemas de alerta.
- **PathfindingManager**: Gestiona el mapa de navegación (`NavigationServer2D`) y recalcula rutas dinámicamente cuando un edificio colapsa y bloquea una calle.

---

### Capa Agents (Entidades Autónomas)

- **CitizenAI**: Máquina de estados finitos para los ciudadanos (Idle, Panic, Evacuating, Injured). Utiliza algoritmos RVO2 para evitar colisiones.
- **RescueUnit**: Clase base para unidades controlables (Ambulancias, Bomberos) que responden a comandos RTS del jugador.

---

### Capa UI (Interfaz de Usuario)

- **CityHUD**: Panel de control principal (Presupuesto, Herramientas, Semáforo de Riesgo).
- **AlertSystem**: Feedback visual y sonoro (Sirenas) que se superpone a la pantalla durante la crisis.

---

### Flujo de Comunicación (Arquitectura de Señales)

```
Sismo (Evento Matemático) → SeismicSensor
↓ (signal: on_quake_detected)
┌──────┴──────────────┐
↓                     ↓
AlertSystem (UI)      CitizenAI (Agentes)
(Suenan Sirenas)      (Entran en Pánico)
```

---

## 2. Diagramas UML

### Diagrama de Clases (Implementación Godot/GDScript)

```
┌─────────────────┐
│ DisasterManager │ (Autoload / Singleton)
├─────────────────┤
│ - current_time  │
│ - budget        │
│ - intensity     │
├─────────────────┤
│ + start_quake() │
│ + stop_quake()  │
│ + get_metrics() │
└────────┬────────┘
         │ manages
         ↓
┌─────────────────┐
│   Building      │ (StaticBody2D)
├─────────────────┤
│ - structural_hp │
│ - soil_type     │
│ - occupants     │
├─────────────────┤
│ + apply_damage()│
│ + collapse()    │<────────┐
│ + reinforce()   │         │
└────────┬────────┘         │
         │ contains         │
         ↓                  │
┌─────────────────┐ ┌───────┴───────┐
│    Citizen      │ │ BuildingState │
├─────────────────┤ ├───────────────┤
│ - health        │ │ - Normal      │
│ - panic_level   │ │ - Damaged     │
│ - nav_agent     │ │ - Collapsed   │
├─────────────────┤ └───────────────┘
│ + evacuate()    │
│ + take_damage() │
└─────────────────┘

┌──────────────────┐
│ SeismicSensor    │ (Observer Subject)
├──────────────────┤
│ signal quake_start
│ signal quake_end │
├──────────────────┤
│ + detect_p_wave()│
└──────────────────┘

┌──────────────────┐       ┌──────────────────┐
│   RescueUnit     │◄──────│   CommandSystem  │
├──────────────────┤       ├──────────────────┤
│ - speed          │       │ - selected_units │
│ - capacity       │       │ - target_pos     │
├──────────────────┤       ├──────────────────┤
│ + move_to(pos)   │       │ + select()       │
│ + rescue_civ()   │       │ + issue_order()  │
└──────────────────┘       └──────────────────┘
```

---

### Diagrama de Casos de Uso (Rol: Director del COE)

```
                ┌──────────────┐
                │   Estudiante │
                │ (Director)   │
                └──────┬───────┘
                       │
    ┌──────────────────┼──────────────────┐
    │                  │                  │
    ↓                  ↓                  ↓
┌──────────┐      ┌─────────────┐    ┌──────────────┐
│ Analizar │      │ Reforzar    │    │ Desplegar    │
│ Mapa de  │      │ Estructuras │    │ Unidades de  │
│ Riesgos  │      │ (Presupuesto│    │ Rescate      │
└──────────┘      │  Limitado)  │    │ (RTS)        │
                  └──────┬──────┘
                         │
            ┌────────────┴────────────┐
            │                         │
            ↓                         ↓
      ┌───────────────┐        ┌──────────────┐
      │ Activar       │        │ Recibir      │
      │ Alarma        │──────→ │ Reporte de   │
      │ Temprana      │        │ Vidas        │
      │ (QTE)         │        │ Salvadas     │
      └───────────────┘        └──────────────┘
```

```
«include»
┌───────────────────────────────┐
│ Sistema de Juego:             │
│ - Calcular daño estructural   │
│ - Simular pánico de masa      │
│ - Bloquear rutas colapsadas   │
└───────────────────────────────┘
```

---

### Diagrama de Secuencia (Colapso de Edificio)

```
GameLoop       Building        CitizenAI      PathfindingServer
│              │               │                 │
│ apply_damage(7.8)            │                 │
│─────────────→│               │                 │
│              │ check_integrity()               │
│              │ state = COLLAPSED               │
│              │ collapse()                      │
│              │──────────────→│                 │
│              │               │ panic()         │
│              │               │────────────────→│
│              │               │                 │ recalculate_map()
│              │               │                 │◄────────────────
│              │               │ find_new_path() │
│              │               │────────────────→│
```

---

## 3. Patrones de Diseño Seleccionados y Justificación

### Observer Pattern (Señales de Godot)

**Ubicación:** `SeismicSensor` → `AlertSystem`, `CitizenAI`

```gdscript
# SeismicSensor.gd
signal on_quake_started(magnitude)

func trigger_event(mag):
    emit_signal("on_quake_started", mag)

# Siren.gd
func _ready():
    var sensor = get_node("/root/SeismicSensor")
    sensor.connect("on_quake_started", self, "_on_alarm_activate")

func _on_alarm_activate(mag):
    play_sound()
```

**Justificación:**
Desacopla la lógica del desastre de la reacción de los objetos. El sensor no necesita saber cuántas sirenas o ciudadanos existen; simplemente emite la señal.

---

### State Pattern

**Ubicación:** `Building`

```gdscript
enum State {NORMAL, DAMAGED, COLLAPSED}
var current_state = State.NORMAL

func change_state(new_state):
    match new_state:
        State.COLLAPSED:
            $Sprite.texture = texture_ruins
            $CollisionShape.disabled = true
            create_debris()
            emit_signal("building_collapsed", self.position)
```

**Justificación:**
Encapsula comportamientos visuales y físicos evitando lógica condicional excesiva.

---

### Singleton Pattern

**Ubicación:** `DisasterManager`

```gdscript
extends Node

var current_intensity = 0.0
var time_elapsed = 0

func _process(delta):
    if current_intensity > 0:
        shake_camera()
```

**Justificación:**
Proporciona una fuente única de verdad global accesible desde cualquier sistema.

---

## 4. Stack Tecnológico Propuesto

### Godot Engine 4.0
- Sistema de nodos jerárquico
- NavigationServer2D optimizado
- TileMaps eficientes
- Ejecutable ligero para hardware escolar

### GDScript
- Sintaxis tipo Python
- Integración total con Godot
- Rendimiento suficiente para 2D

### SQLite
- Base de datos local serverless
- Guarda métricas educativas
- Funciona sin internet

### Herramientas
- IDE: Godot Editor
- Control de versiones: Git + GitHub
- Arte: Inkscape
- Gestión: GitHub Projects

---

## 5. Estructura de Directorios

```
res://
├── assets/
│   ├── audio/
│   ├── sprites/
│   └── fonts/
├── src/
│   ├── autoload/
│   ├── agents/
│   ├── buildings/
│   ├── systems/
│   └── ui/
├── levels/
└── data/
```

---

## 6. Métricas de Calidad (SOLID)

**SRP:** `Citizen` solo maneja movimiento y salud.  
**OCP:** Nuevos edificios heredan sin modificar la base.  
**LSP:** Ambulancias/Bomberos sustituyen `RescueUnit`.  
**ISP:** Señales específicas evitan dependencias grandes.  
**DIP:** UI escucha señales, no depende de edificios.

---