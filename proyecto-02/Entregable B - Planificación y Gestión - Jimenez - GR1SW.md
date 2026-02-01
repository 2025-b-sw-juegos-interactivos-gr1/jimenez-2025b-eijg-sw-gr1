# B. PLANIFICACIÓN Y GESTIÓN (Project Management)

**Herramienta de Gestión:** GitHub Projects  
**Metodología:** Scrum (Sprints semanales)  
**Enlace al Tablero:** [Ver tablero del proyecto](https://github.com/orgs/2025-b-sw-juegos-interactivos-gr1/projects/11/views/1)

---

## ÉPICA 1: Concepto y Fundamentación Teórica

**Meta:** Definir las reglas pedagógicas y técnicas del simulador basadas en la gestión de riesgos real.

- **E1-HU-01: Investigación Normativa (NEC-15).** (Investigar la Norma Ecuatoriana de la Construcción para definir las variables de resistencia de los edificios: Suelo, Estructura, Año).
  - *Estimación:* 3 horas.

- **E1-HU-02: Redacción del High Concept y MDA.** (Escribir GDD Cap. I y II: Definir la estética de "Responsabilidad Civil" y la dinámica de escasez de presupuesto).
  - *Estimación:* 4 horas.

- **E1-HU-03: Bocetado de Niveles (Paper Prototyping).** (Dibujar en papel el layout de los 3 niveles: Simulacro, Laderas Inestables y Zona Cero).
  - *Estimación:* 2 horas.

---

## ÉPICA 2: Ingeniería Core (Godot Engine)

**Meta:** Configurar el entorno de desarrollo e implementar la base técnica del RTS (Cámara y Mapa).

- **E2-HU-04: Configuración del Repositorio.** (Inicializar proyecto en Godot 4.0, configurar `.gitignore` para ignorar la carpeta `.godot/` y subir el primer commit).
  - *Estimación:* 1 hora.

- **E2-HU-05: Sistema de Mapa Isométrico.** (Configurar un `TileMap` con capas de terreno y colisiones. Pintar un sector de prueba de 20x20 tiles).
  - *Estimación:* 3 horas.

- **E2-HU-06: Controlador de Cámara RTS.** (Programar script `CameraController.gd` para movimiento con WASD, límites del mapa y Zoom con la rueda del mouse).
  - *Estimación:* 2 horas.

---

## ÉPICA 3: Mecánicas de Simulación (Backend Lógico)

**Meta:** Implementar los algoritmos que calculan el daño sísmico y gestionan el estado de los edificios.

- **E3-HU-07: Singleton "DisasterManager".** (Crear clase global que controle el tiempo de la partida y tenga la función `trigger_earthquake(magnitud)`).
  - *Estimación:* 3 horas.

- **E3-HU-08: Máquina de Estados de Edificios.** (Programar la lógica para cambiar estados: `Normal` → `Dañado` → `Colapsado` y actualizar el sprite correspondiente).
  - *Estimación:* 4 horas.

- **E3-HU-09: Algoritmo de Vulnerabilidad.** (Implementar la fórmula matemática: `Daño = Magnitud - (CalidadSuelo + Refuerzos)` en GDScript).
  - *Estimación:* 2 horas.

---

## ÉPICA 4: Agentes y Sistema de Rescate

**Meta:** Programar la IA de los ciudadanos y el control de las unidades de emergencia.

- **E4-HU-10: Pathfinding de Ciudadanos.** (Configurar `NavigationAgent2D` en Godot para que los NPCs busquen autónomamente la zona segura evitando obstáculos).
  - *Estimación:* 5 horas.

- **E4-HU-11: Sistema de Selección (RTS Controls).** (Programar Raycast para seleccionar ambulancias con clic izquierdo y moverlas con clic derecho).
  - *Estimación:* 4 horas.

---

## ÉPICA 5: UI, Feedback y Entrega

**Meta:** Interfaz de usuario educativa y sistema de reporte de aprendizaje.

- **E5-HU-12: HUD de Gestión.** (Crear interfaz gráfica que muestre Presupuesto, Población Viva y Cronómetro del sismo).
  - *Estimación:* 3 horas.

- **E5-HU-13: Sistema de Reporte (JSON).** (Programar guardado de estadísticas finales: Vidas salvadas vs. Presupuesto invertido en un archivo local).
  - *Estimación:* 2 horas.

- **E5-HU-14: Audio Espacial.** (Integrar sonidos de sirenas de alerta temprana y efectos de derrumbe).
  - *Estimación:* 2 horas.