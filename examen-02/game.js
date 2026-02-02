/**
 * SHOOTER VERTICAL SLICE - BABYLON.JS
 * Examen 002 - Desarrollo de Juegos Interactivos
 * 
 * Arquitectura del Juego:
 * - GameManager: Patrón Singleton para gestión global del juego
 * - Player: Sistema de movimiento FPS y disparo
 * - Enemy: Sistema de salud con feedback visual
 * - Bullet: Física de proyectiles con detección de colisiones
 */

class GameManager {
    constructor() {
        if (GameManager.instance) {
            return GameManager.instance;
        }
        GameManager.instance = this;
        
        this.score = 0;
        this.canvas = document.getElementById('renderCanvas');
        this.engine = new BABYLON.Engine(this.canvas, true);
        this.scene = null;
        this.player = null;
        this.enemy = null;
        this.bullets = [];
        this.inputMap = {};
        this.obstaclePositions = []; // Posiciones de obstáculos para evitar spawns
        
        // Sistema de juego
        this.targetKills = 3;         // Objetivo: 3 eliminaciones
        this.timeLimit = 30;          // 30 segundos
        this.timeRemaining = 30;
        this.gameOver = false;
        this.gameWon = false;
        
        this.init();
    }

    init() {
        this.createScene();
        this.setupInput();
        this.startGameLoop();
        this.startTimer(); // Iniciar temporizador
        
        // Resize handling
        window.addEventListener('resize', () => {
            this.engine.resize();
        });
    }

    createScene() {
        this.scene = new BABYLON.Scene(this.engine);
        this.scene.clearColor = new BABYLON.Color3(0.2, 0.3, 0.4);
        this.scene.gravity = new BABYLON.Vector3(0, -9.81, 0);
        this.scene.collisionsEnabled = true;

        // Iluminación
        const hemisphericLight = new BABYLON.HemisphericLight(
            "hemiLight",
            new BABYLON.Vector3(0, 1, 0),
            this.scene
        );
        hemisphericLight.intensity = 0.7;

        const directionalLight = new BABYLON.DirectionalLight(
            "dirLight",
            new BABYLON.Vector3(-1, -2, -1),
            this.scene
        );
        directionalLight.position = new BABYLON.Vector3(20, 40, 20);
        directionalLight.intensity = 0.5;

        // Crear entorno
        this.createEnvironment();
        
        // Crear jugador
        this.player = new Player(this.scene, this);
        
        // Crear enemigo
        this.enemy = new Enemy(this.scene, this);
    }

    createEnvironment() {
        // Suelo con textura
        const ground = BABYLON.MeshBuilder.CreateGround(
            "ground",
            { width: 50, height: 50 },
            this.scene
        );
        
        const groundMaterial = new BABYLON.StandardMaterial("groundMat", this.scene);
        groundMaterial.diffuseTexture = new BABYLON.Texture("suelo.avif", this.scene);
        groundMaterial.diffuseTexture.uScale = 25; // Repetir más veces para bloques más pequeños
        groundMaterial.diffuseTexture.vScale = 25;
        groundMaterial.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        ground.material = groundMaterial;
        ground.checkCollisions = true;

        // Paredes del escenario
        this.createWall(0, 2.5, -25, 50, 5, 1);
        this.createWall(0, 2.5, 25, 50, 5, 1);
        this.createWall(-25, 2.5, 0, 1, 5, 50);
        this.createWall(25, 2.5, 0, 1, 5, 50);

        // Obstáculos decorativos
        this.createObstacle(-10, 1, -10, 2, 2, 2);
        this.createObstacle(10, 1, -10, 2, 2, 2);
        this.createObstacle(-10, 1, 10, 2, 2, 2);
        
        // Guardar posición inicial del jugador para evitar spawn del enemigo ahí
        this.obstaclePositions.push({ x: 0, z: -15, radius: 5 }); // Posición del jugador
    }

    createWall(x, y, z, width, height, depth) {
        const wall = BABYLON.MeshBuilder.CreateBox(
            "wall",
            { width: width, height: height, depth: depth },
            this.scene
        );
        wall.position = new BABYLON.Vector3(x, y, z);
        
        const wallMaterial = new BABYLON.StandardMaterial("wallMat", this.scene);
        wallMaterial.diffuseColor = new BABYLON.Color3(0.5, 0.5, 0.6);
        wall.material = wallMaterial;
        wall.checkCollisions = true;
    }

    createObstacle(x, y, z, width, height, depth) {
        const obstacle = BABYLON.MeshBuilder.CreateBox(
            "obstacle",
            { width: width, height: height, depth: depth },
            this.scene
        );
        obstacle.position = new BABYLON.Vector3(x, y, z);
        
        const obstacleMaterial = new BABYLON.StandardMaterial("obstacleMat", this.scene);
        obstacleMaterial.diffuseTexture = new BABYLON.Texture("wood.jpg", this.scene);
        obstacleMaterial.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
        obstacle.material = obstacleMaterial;
        obstacle.checkCollisions = true;
        
        // Guardar posición para evitar spawns
        this.obstaclePositions.push({ x: x, z: z, radius: Math.max(width, depth) + 3 });
    }

    getRandomSpawnPosition() {
        const maxAttempts = 50;
        const mapSize = 20; // Área utilizable (-20 a 20 en X y Z)
        
        for (let i = 0; i < maxAttempts; i++) {
            // Generar posición aleatoria
            const x = (Math.random() * mapSize * 2) - mapSize;
            const z = (Math.random() * mapSize * 2) - mapSize;
            
            // Verificar que no esté cerca de obstáculos o jugador
            let isValid = true;
            for (const obstacle of this.obstaclePositions) {
                const distance = Math.sqrt(
                    Math.pow(x - obstacle.x, 2) + 
                    Math.pow(z - obstacle.z, 2)
                );
                
                if (distance < obstacle.radius) {
                    isValid = false;
                    break;
                }
            }
            
            if (isValid) {
                return new BABYLON.Vector3(x, -0.1, z);
            }
        }
        
        // Si no encuentra posición válida, usar posición por defecto segura
        return new BABYLON.Vector3(15, -0.1, 15);
    }

    setupInput() {
        this.scene.onKeyboardObservable.add((kbInfo) => {
            switch (kbInfo.type) {
                case BABYLON.KeyboardEventTypes.KEYDOWN:
                    this.inputMap[kbInfo.event.key.toLowerCase()] = true;
                    
                    // Detectar SHIFT
                    if (kbInfo.event.code === "ShiftLeft" || kbInfo.event.code === "ShiftRight") {
                        this.inputMap['shift'] = true;
                    }
                    
                    // Iniciar disparo continuo con ESPACIO
                    if (kbInfo.event.code === "Space" && !this.player.isShooting) {
                        this.player.isShooting = true;
                        this.player.shoot(); // Primer disparo inmediato
                    }
                    break;
                case BABYLON.KeyboardEventTypes.KEYUP:
                    this.inputMap[kbInfo.event.key.toLowerCase()] = false;
                    
                    // Liberar SHIFT
                    if (kbInfo.event.code === "ShiftLeft" || kbInfo.event.code === "ShiftRight") {
                        this.inputMap['shift'] = false;
                    }
                    
                    // Detener disparo al soltar ESPACIO
                    if (kbInfo.event.code === "Space") {
                        this.player.isShooting = false;
                    }
                    break;
            }
        });
    }

    startGameLoop() {
        this.engine.runRenderLoop(() => {
            const deltaTime = this.engine.getDeltaTime() / 1000;
            
            // Actualizar jugador (solo si el juego no terminó)
            if (this.player && !this.gameOver) {
                this.player.update(deltaTime);
            }

            // Actualizar balas
            for (let i = this.bullets.length - 1; i >= 0; i--) {
                const bullet = this.bullets[i];
                if (bullet) {
                    bullet.update(deltaTime);
                    
                    if (bullet.shouldDestroy) {
                        bullet.destroy();
                        this.bullets.splice(i, 1);
                    }
                }
            }

            this.scene.render();
        });
    }

    addBullet(bullet) {
        this.bullets.push(bullet);
    }

    enemyKilled() {
        if (this.gameOver) return;
        
        this.score++;
        document.getElementById('score').textContent = this.score;
        
        // Verificar si ganó
        if (this.score >= this.targetKills) {
            this.winGame();
            return;
        }
        
        // Mostrar mensaje
        this.showMessage("¡ENEMIGO ELIMINADO!");
        
        // Respawnear enemigo después de 1 segundo (más rápido)
        setTimeout(() => {
            if (!this.gameOver) {
                this.enemy = new Enemy(this.scene, this);
            }
        }, 1000);
    }

    updateEnemyHealthUI(health) {
        document.getElementById('enemyHealth').textContent = Math.max(0, health);
    }

    showMessage(text, className = '') {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = className;
        messageEl.style.display = 'block';
        
        if (!this.gameOver) {
            setTimeout(() => {
                messageEl.style.display = 'none';
            }, 1500);
        }
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            if (this.gameOver) {
                clearInterval(this.timerInterval);
                return;
            }
            
            this.timeRemaining--;
            document.getElementById('timer').textContent = this.timeRemaining;
            
            // Cambiar color cuando queda poco tiempo
            if (this.timeRemaining <= 10) {
                document.getElementById('timer').style.color = '#f44336';
            }
            
            if (this.timeRemaining <= 0) {
                this.loseGame();
            }
        }, 1000);
    }
    
    winGame() {
        this.gameOver = true;
        this.gameWon = true;
        clearInterval(this.timerInterval);
        
        this.showMessage("¡VICTORIA!\n🏆 Completaste el objetivo", 'win');
        
        // Deshabilitar controles
        if (this.player) {
            this.player.isShooting = false;
        }
    }
    
    loseGame() {
        this.gameOver = true;
        this.gameWon = false;
        clearInterval(this.timerInterval);
        
        this.showMessage("¡DERROTA!\n⏰ Se acabó el tiempo\nPresiona F5 para reintentar", 'lose');
        
        // Deshabilitar controles
        if (this.player) {
            this.player.isShooting = false;
        }
    }
}

class Player {
    constructor(scene, gameManager) {
        this.scene = scene;
        this.gameManager = gameManager;
        this.normalSpeed = 0.5;
        this.sprintSpeed = 1.2;
        this.shootCooldown = 0;
        this.shootDelay = 0.3; // Cooldown más rápido para disparos más realistas
        this.isSprinting = false;
        this.isShooting = false; // Nueva variable para disparo continuo
        
        this.createCamera();
    }

    createCamera() {
        // Cámara FPS con controles de mouse
        this.camera = new BABYLON.UniversalCamera(
            "playerCamera",
            new BABYLON.Vector3(0, 2, -15),
            this.scene
        );
        
        this.camera.attachControl(this.gameManager.canvas, true);
        
        // Sistema de colisiones mejorado
        this.camera.ellipsoid = new BABYLON.Vector3(0.5, 1, 0.5);
        this.camera.checkCollisions = true;
        this.camera.applyGravity = true;
        
        // Configurar teclas WASD para movimiento con colisiones
        this.camera.keysUp = [87];    // W
        this.camera.keysDown = [83];  // S
        this.camera.keysLeft = [65];  // A
        this.camera.keysRight = [68]; // D
        this.camera.speed = this.normalSpeed;
        
        // Ajustes de sensibilidad del mouse
        this.camera.angularSensibility = 2000;
        this.camera.inertia = 0.5;
        this.camera.minZ = 0.1;
    }

    update(deltaTime) {
        // Sistema de Sprint con SHIFT
        const inputMap = this.gameManager.inputMap;
        const isShiftPressed = inputMap['shift'];
        
        if (isShiftPressed && !this.isSprinting) {
            this.isSprinting = true;
            this.camera.speed = this.sprintSpeed;
        } else if (!isShiftPressed && this.isSprinting) {
            this.isSprinting = false;
            this.camera.speed = this.normalSpeed;
        }
        
        // Actualizar cooldown de disparo
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }
        
        // Disparo continuo mientras ESPACIO esté presionado
        if (this.isShooting && this.shootCooldown <= 0) {
            this.shoot();
        }
    }

    shoot() {
        if (this.shootCooldown > 0) return;
        if (this.gameManager.gameOver) return; // No disparar si el juego terminó

        const bullet = new Bullet(
            this.scene,
            this.gameManager,
            this.camera.position.clone(),
            this.camera.getDirection(BABYLON.Vector3.Forward())
        );

        this.gameManager.addBullet(bullet);
        this.shootCooldown = this.shootDelay;

        // Sonido de disparo simulado con feedback visual
        console.log("💥 DISPARO!");
    }
}

class Enemy {
    constructor(scene, gameManager) {
        this.scene = scene;
        this.gameManager = gameManager;
        this.health = 100;
        this.maxHealth = 100;
        this.isAlive = true;
        
        this.createMesh();
        this.gameManager.updateEnemyHealthUI(this.health);
    }

    createMesh() {
        // Obtener posición aleatoria válida
        const spawnPosition = this.gameManager.getRandomSpawnPosition();
        
        // Cargar modelo 3D del soldado
        BABYLON.SceneLoader.ImportMesh(
            "",
            "",
            "soldado.glb",
            this.scene,
            (meshes) => {
                // El modelo cargado
                this.mesh = meshes[0];
                
                // Posicionar el soldado en posición aleatoria
                this.mesh.position = spawnPosition;
                
                // Escalar a tamaño apropiado
                this.mesh.scaling = new BABYLON.Vector3(2, 2, 2);
                
                // Rotar 90° a la izquierda
                this.mesh.rotation.x = Math.PI / 2;
                
                // Hacer que el enemigo sea detectable
                this.mesh.enemyInstance = this;
                
                // Guardar referencia al material original para el flash de daño
                if (meshes.length > 1 && meshes[1].material) {
                    this.material = meshes[1].material;
                } else if (this.mesh.material) {
                    this.material = this.mesh.material;
                } else {
                    // Crear material por defecto si no tiene
                    this.material = new BABYLON.StandardMaterial("enemyMat", this.scene);
                    this.material.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.8);
                    if (meshes.length > 1) {
                        meshes[1].material = this.material;
                    }
                }
            },
            null,
            (scene, message, exception) => {
                console.error("Error cargando soldado.glb:", message);
                // Fallback: crear cápsula si falla la carga
                this.createFallbackMesh();
            }
        );
    }
    
    createFallbackMesh() {
        // Enemigo como cápsula (fallback si no carga el modelo)
        this.mesh = BABYLON.MeshBuilder.CreateCapsule(
            "enemy",
            { height: 3, radius: 0.8 },
            this.scene
        );
        
        this.mesh.position = new BABYLON.Vector3(0, 1.5, 10);
        
        // Material del enemigo
        this.material = new BABYLON.StandardMaterial("enemyMat", this.scene);
        this.material.diffuseColor = new BABYLON.Color3(1, 0.2, 0.2);
        this.material.emissiveColor = new BABYLON.Color3(0.3, 0, 0);
        this.mesh.material = this.material;

        // Hacer que el enemigo sea detectable
        this.mesh.enemyInstance = this;
    }

    takeDamage(damage) {
        if (!this.isAlive) return;
        if (this.gameManager.gameOver) return; // No procesar daño si el juego terminó

        this.health -= damage;
        this.gameManager.updateEnemyHealthUI(this.health);

        // Feedback visual - Flash rojo
        this.flashDamage();

        console.log(`🎯 Enemigo recibió ${damage} de daño. Salud restante: ${this.health}`);

        if (this.health <= 0) {
            this.die();
        }
    }

    flashDamage() {
        // Solo feedback visual en el HUD, sin cambiar el color del soldado
        const hud = document.getElementById('hud');
        hud.classList.add('damage-flash');
        setTimeout(() => hud.classList.remove('damage-flash'), 300);
    }

    die() {
        this.isAlive = false;
        console.log("💀 ¡ENEMIGO ELIMINADO!");

        if (!this.mesh) {
            this.gameManager.enemyKilled();
            return;
        }

        // Animación de muerte - expandir y desvanecer
        const deathAnimation = new BABYLON.Animation(
            "deathAnim",
            "scaling",
            30,
            BABYLON.Animation.ANIMATIONTYPE_VECTOR3,
            BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
        );

        const currentScale = this.mesh.scaling.clone();
        const keys = [
            { frame: 0, value: currentScale },
            { frame: 15, value: new BABYLON.Vector3(currentScale.x * 1.5, currentScale.y * 0.5, currentScale.z * 1.5) },
            { frame: 30, value: new BABYLON.Vector3(0.1, 0.1, 0.1) }
        ];

        deathAnimation.setKeys(keys);
        this.mesh.animations = [];
        this.mesh.animations.push(deathAnimation);

        this.scene.beginAnimation(this.mesh, 0, 30, false, 1, () => {
            if (this.mesh) {
                this.mesh.dispose();
                this.mesh = null;
            }
            this.gameManager.enemyKilled();
        });
    }
}

class Bullet {
    constructor(scene, gameManager, position, direction) {
        this.scene = scene;
        this.gameManager = gameManager;
        this.speed = 150; // Velocidad ultra rápida como balas reales (150 unidades/seg)
        this.damage = 25;
        this.lifetime = 2; // Reducido porque viaja más rápido
        this.shouldDestroy = false;
        
        this.createMesh(position, direction);
    }

    createMesh(position, direction) {
        // Bala como punto pequeño (esfera diminuta)
        this.mesh = BABYLON.MeshBuilder.CreateSphere(
            "bullet",
            { 
                diameter: 0.1,    // Punto muy pequeño
                segments: 8       // Bajo detalle para mejor rendimiento
            },
            this.scene
        );
        
        this.mesh.position = position.add(direction.scale(2)); // Spawn adelante del jugador
        
        // Material brillante con efecto tracer (bala trazadora)
        const material = new BABYLON.StandardMaterial("bulletMat", this.scene);
        material.diffuseColor = new BABYLON.Color3(1, 0.9, 0.3);
        material.emissiveColor = new BABYLON.Color3(1, 0.8, 0.2); // Brillo intenso
        material.specularColor = new BABYLON.Color3(1, 1, 0.8);
        this.mesh.material = material;

        // Dirección de movimiento
        this.direction = direction.normalize();

        // Trail effect mejorado (rastro de luz tipo tracer)
        this.createTrail();
    }

    createTrail() {
        // Efecto de rastro sutil para el punto
        const trail = BABYLON.MeshBuilder.CreateSphere(
            "trail",
            { diameter: 0.2, segments: 6 },
            this.scene
        );
        trail.parent = this.mesh;
        
        const trailMat = new BABYLON.StandardMaterial("trailMat", this.scene);
        trailMat.diffuseColor = new BABYLON.Color3(1, 0.7, 0.1);
        trailMat.alpha = 0.6;
        trailMat.emissiveColor = new BABYLON.Color3(1, 0.9, 0.3); // Muy brillante
        trail.material = trailMat;
    }

    update(deltaTime) {
        // Mover la bala
        this.mesh.position.addInPlace(this.direction.scale(this.speed * deltaTime));

        // Reducir lifetime
        this.lifetime -= deltaTime;
        if (this.lifetime <= 0) {
            this.shouldDestroy = true;
            return;
        }

        // Detección de colisiones con el enemigo
        this.checkCollisions();
    }

    checkCollisions() {
        const enemy = this.gameManager.enemy;
        
        // Verificaciones de seguridad
        if (!enemy || !enemy.isAlive || !enemy.mesh) return;
        if (this.gameManager.gameOver) return;

        const distance = BABYLON.Vector3.Distance(
            this.mesh.position,
            enemy.mesh.position
        );

        // Radio de colisión más ajustado para balas realistas
        if (distance < 1.5) {
            enemy.takeDamage(this.damage);
            this.shouldDestroy = true;
        }
    }

    destroy() {
        if (this.mesh) {
            this.mesh.dispose();
        }
    }
}

// Inicializar el juego cuando el DOM esté listo
window.addEventListener('DOMContentLoaded', () => {
    console.log("🎮 Iniciando Shooter Vertical Slice...");
    new GameManager();
});
