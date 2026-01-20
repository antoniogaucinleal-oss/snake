/**
 * Snake Game Aventura - Versión con Personajes Animados
 * Caza 20.000 ratoncitos para desbloquear personajes especiales
 */

class SnakeAventura {
    constructor() {
        // Canvas y contexto
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Elementos del DOM
        this.elements = {
            score: document.getElementById('score'),
            highScore: document.getElementById('high-score'),
            foodCount: document.getElementById('food-count'),
            totalMice: document.getElementById('total-mice'),
            // speed: document.getElementById('speed'), // Eliminado
            gameStatus: document.getElementById('game-status'),
            gameOverlay: document.getElementById('gameOverlay'),
            overlayTitle: document.getElementById('overlayTitle'),
            overlayMessage: document.getElementById('overlayMessage'),
            characterPreview: document.getElementById('characterPreview'),
            startBtn: document.getElementById('startBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            restartBtn: document.getElementById('restartBtn'),
            touchIndicator: document.getElementById('touchIndicator'),
            mobileControls: document.getElementById('mobileControls'),
            characterSelector: document.getElementById('characterSelector'),
            selectCharacterBtn: document.getElementById('selectCharacterBtn')
        };
        
        // Configuración del juego
        this.config = {
            gridSize: 20,
            tileCount: null,
            speed: 200, // Velocidad constante durante todo el juego
            foodScore: 10,
            unlockCost: 20000 // 20.000 ratoncitos para desbloquear
        };
        
        // Personajes
        this.characters = {
            normal: {
                name: 'Serpiente Normal',
                icon: 'fa-snake',
                unlocked: true,
                color1: '#00ff88',
                color2: '#00d4aa',
                animation: 'wiggle',
                speed: 1.0 // Velocidad constante
            },
            payaso: {
                name: 'Serpiente Payaso',
                icon: 'fa-theater-masks',
                unlocked: false,
                color1: '#ff69b4',
                color2: '#ffff00',
                animation: 'colorChange',
                speed: 1.0 // Velocidad constante
            },
            motorista: {
                name: 'Serpiente Motorista',
                icon: 'fa-motorcycle',
                unlocked: false,
                color1: '#ff4500',
                color2: '#ffd700',
                animation: 'speed',
                speed: 1.0 // Velocidad constante
            },
            cavern: {
                name: 'Serpiente Caovon',
                icon: 'fa-campground',
                unlocked: false,
                color1: '#8b4513',
                color2: '#ff6347',
                animation: 'pulse',
                speed: 1.0 // Velocidad constante
            }
        };
        
        // Estado del juego
        this.state = {
            snake: [],
            direction: { x: 1, y: 0 },
            nextDirection: { x: 1, y: 0 },
            food: {},
            score: 0,
            highScore: this.loadHighScore(),
            speed: this.config.speed, // Velocidad constante
            isPlaying: false,
            isPaused: false,
            isGameOver: false,
            isMoving: false,
            foodCount: 0,
            totalMice: this.loadTotalMice(),
            lastUpdateTime: 0,
            currentCharacter: this.loadCurrentCharacter(),
            unlockedCharacters: this.loadUnlockedCharacters()
        };
        
        // Control de entrada
        this.input = {
            touchStart: null,
            touchEnd: null,
            minSwipeDistance: 50,
            keys: {}
        };
        
        // Efectos visuales
        this.effects = {
            particles: [],
            screenShake: { intensity: 0, duration: 0 },
            pulseEffect: { active: false, intensity: 0 },
            mouseAnimations: []
        };
        
        // Sonidos
        this.audioContext = null;
        this.sounds = {};
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.setupEventListeners();
        this.initAudio();
        this.updateCharacterSelector();
        this.selectCharacter(this.state.currentCharacter);
        this.showCharacterSelector();
    }
    
    setupCanvas() {
        const container = this.canvas.parentElement;
        const containerWidth = container.clientWidth - 40;
        const containerHeight = container.clientHeight - 40;
        
        const size = Math.min(containerWidth, containerHeight, 600);
        this.canvas.width = size;
        this.canvas.height = size;
        
        this.config.tileCount = Math.floor(size / this.config.gridSize);
        this.ctx.imageSmoothingEnabled = false;
    }
    
    setupEventListeners() {
        // Botones principales
        this.elements.startBtn.addEventListener('click', () => this.startGame());
        this.elements.pauseBtn.addEventListener('click', () => this.togglePause());
        this.elements.restartBtn.addEventListener('click', () => this.restartGame());
        
        // Selector de personajes
        this.elements.selectCharacterBtn.addEventListener('click', () => this.startGameFromSelector());
        
        // Tarjetas de personajes
        document.querySelectorAll('.character-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const character = e.currentTarget.dataset.character;
                this.selectCharacter(character);
            });
        });
        
        // Controles móviles
        document.querySelectorAll('.d-pad-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const direction = e.currentTarget.dataset.direction;
                this.handleDirectionInput(direction);
            });
        });
        
        // Eventos de entrada
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault());
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        
        window.addEventListener('resize', () => this.setupCanvas());
    }
    
    selectCharacter(characterType) {
        const character = this.characters[characterType];
        
        if (!character.unlocked && !this.state.unlockedCharacters[characterType]) {
            // Verificar si puede desbloquear
            if (this.state.totalMice >= this.config.unlockCost) {
                this.unlockCharacter(characterType);
            } else {
                this.showMessage('¡Necesitas más ratoncitos!', `Te faltan ${this.config.unlockCost - this.state.totalMice} ratoncitos`);
                return;
            }
        }
        
        // Actualizar selección visual
        document.querySelectorAll('.character-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        const selectedCard = document.querySelector(`[data-character="${characterType}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }
        
        this.state.currentCharacter = characterType;
        this.saveCurrentCharacter(characterType);
        this.updateCharacterPreview();
    }
    
    unlockCharacter(characterType) {
        this.characters[characterType].unlocked = true;
        this.state.unlockedCharacters[characterType] = true;
        this.saveUnlockedCharacters();
        
        // Actualizar UI
        const statusElement = document.getElementById(`${characterType}-status`);
        if (statusElement) {
            statusElement.classList.remove('locked');
            statusElement.classList.add('unlocked');
            statusElement.innerHTML = '✓ Desbloqueado';
        }
        
        this.showMessage('¡Personaje Desbloqueado!', `¡Has desbloqueado a ${this.characters[characterType].name}!`);
    }
    
    updateCharacterSelector() {
        // Actualizar estados de desbloqueo
        Object.keys(this.characters).forEach(characterType => {
            const statusElement = document.getElementById(`${characterType}-status`);
            const costElement = document.getElementById(`${characterType}-cost`);
            
            if (this.characters[characterType].unlocked || this.state.unlockedCharacters[characterType]) {
                if (statusElement) {
                    statusElement.classList.remove('locked');
                    statusElement.classList.add('unlocked');
                    statusElement.innerHTML = '✓ Desbloqueado';
                }
            } else {
                if (costElement) {
                    costElement.textContent = `${this.config.unlockCost.toLocaleString()} ratoncitos`;
                }
            }
        });
    }
    
    updateCharacterPreview() {
        const character = this.characters[this.state.currentCharacter];
        if (this.elements.characterPreview) {
            this.elements.characterPreview.innerHTML = `
                <i class="fas ${character.icon}"></i>
                <span>${character.name}</span>
            `;
        }
    }
    
    showCharacterSelector() {
        this.elements.characterSelector.style.display = 'block';
        this.elements.gameOverlay.style.display = 'none';
        this.resetGame();
    }
    
    startGameFromSelector() {
        this.elements.characterSelector.style.display = 'none';
        this.startGame();
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
        } catch (error) {
            console.warn('Web Audio API no soportada:', error);
        }
    }
    
    createSounds() {
        this.sounds = {
            eat: this.createTone(800, 0.1, 'sine'),
            squeak: this.createTone(1000, 0.05, 'sine'),
            gameOver: this.createTone(200, 0.5, 'sawtooth'),
            // levelUp: this.createTone(600, 0.3, 'sine'), // Eliminado
            move: this.createTone(400, 0.05, 'triangle')
        };
    }
    
    createTone(frequency, duration, type = 'sine') {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }
    
    playSound(soundName) {
        if (this.sounds[soundName] && this.audioContext) {
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.sounds[soundName]();
        }
    }
    
    handleKeyDown(e) {
        if (!this.state.isPlaying || this.state.isGameOver) return;
        
        this.input.keys[e.code] = true;
        
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
        
        switch (e.code) {
            case 'ArrowUp':
            case 'KeyW':
                this.setDirection({ x: 0, y: -1 });
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.setDirection({ x: 0, y: 1 });
                break;
            case 'ArrowLeft':
            case 'KeyA':
                this.setDirection({ x: -1, y: 0 });
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.setDirection({ x: 1, y: 0 });
                break;
            case 'Space':
                this.togglePause();
                break;
        }
    }
    
    handleKeyUp(e) {
        this.input.keys[e.code] = false;
    }
    
    handleTouchStart(e) {
        if (!this.state.isPlaying) return;
        
        const touch = e.touches[0];
        this.input.touchStart = {
            x: touch.clientX,
            y: touch.clientY,
            time: Date.now()
        };
        
        this.showTouchIndicator(touch.clientX, touch.clientY);
    }
    
    handleTouchEnd(e) {
        if (!this.input.touchStart) return;
        
        const touch = e.changedTouches[0];
        this.input.touchEnd = {
            x: touch.clientX,
            y: touch.clientY,
            time: Date.now()
        };
        
        this.processSwipe();
        this.hideTouchIndicator();
        
        this.input.touchStart = null;
        this.input.touchEnd = null;
    }
    
    processSwipe() {
        const start = this.input.touchStart;
        const end = this.input.touchEnd;
        
        if (!start || !end) return;
        
        const deltaX = end.x - start.x;
        const deltaY = end.y - start.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        if (distance < this.input.minSwipeDistance) return;
        
        const absX = Math.abs(deltaX);
        const absY = Math.abs(deltaY);
        
        if (absX > absY) {
            this.setDirection({ x: deltaX > 0 ? 1 : -1, y: 0 });
        } else {
            this.setDirection({ x: 0, y: deltaY > 0 ? 1 : -1 });
        }
    }
    
    handleClick(e) {
        if (!this.state.isPlaying || this.state.isPaused) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        const deltaX = x - centerX;
        const deltaY = y - centerY;
        
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            this.setDirection({ x: deltaX > 0 ? 1 : -1, y: 0 });
        } else {
            this.setDirection({ x: 0, y: deltaY > 0 ? 1 : -1 });
        }
    }
    
    handleDirectionInput(direction) {
        if (!this.state.isPlaying || this.state.isGameOver) return;
        
        const directions = {
            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 }
        };
        
        this.setDirection(directions[direction]);
    }
    
    setDirection(newDirection) {
        const currentDirection = this.state.direction;
        if (currentDirection.x === -newDirection.x && currentDirection.y === -newDirection.y) {
            return;
        }
        
        this.state.nextDirection = newDirection;
        this.playSound('move');
    }
    
    showTouchIndicator(x, y) {
        this.elements.touchIndicator.style.left = (x - 30) + 'px';
        this.elements.touchIndicator.style.top = (y - 30) + 'px';
        this.elements.touchIndicator.style.display = 'block';
        this.elements.touchIndicator.classList.add('pulse');
    }
    
    hideTouchIndicator() {
        this.elements.touchIndicator.style.display = 'none';
        this.elements.touchIndicator.classList.remove('pulse');
    }
    
    startGame() {
        if (this.state.isGameOver) {
            this.restartGame();
            return;
        }
        
        this.state.isPlaying = true;
        this.state.isPaused = false;
        this.hideOverlay();
        this.gameLoop();
        
        this.updateUI();
        this.updateGameStatus('Cazando ratoncitos...');
    }
    
    pauseGame() {
        this.state.isPaused = true;
        this.elements.pauseBtn.innerHTML = '<i class="fas fa-play"></i> CONTINUAR';
        this.showOverlay('Pausa', 'La cacería está en pausa');
        this.updateGameStatus('Descansando');
    }
    
    resumeGame() {
        this.state.isPaused = false;
        this.hideOverlay();
        this.gameLoop();
        this.updateGameStatus('Cazando ratoncitos...');
    }
    
    togglePause() {
        if (!this.state.isPlaying || this.state.isGameOver) return;
        
        if (this.state.isPaused) {
            this.resumeGame();
        } else {
            this.pauseGame();
        }
    }
    
    restartGame() {
        this.resetGame();
        this.startGame();
    }
    
    resetGame() {
        this.state.snake = [
            { x: Math.floor(this.config.tileCount / 2), y: Math.floor(this.config.tileCount / 2) }
        ];
        this.state.direction = { x: 1, y: 0 };
        this.state.nextDirection = { x: 1, y: 0 };
        this.state.score = 0;
        this.state.level = 1;
        this.state.speed = this.config.speed;
        this.state.foodCount = 0;
        this.state.isPlaying = false;
        this.state.isPaused = false;
        this.state.isGameOver = false;
        
        this.generateFood();
        this.updateUI();
        this.updateGameStatus('Seleccionando personaje');
        
        // Limpiar efectos
        this.effects.particles = [];
        this.effects.screenShake = { intensity: 0, duration: 0 };
        
        // Actualizar botones
        this.elements.startBtn.style.display = 'inline-flex';
        this.elements.pauseBtn.style.display = 'none';
        this.elements.restartBtn.style.display = 'none';
    }
    
    gameLoop(currentTime = 0) {
        if (!this.state.isPlaying || this.state.isPaused || this.state.isGameOver) {
            return;
        }
        
        const deltaTime = currentTime - this.state.lastUpdateTime;
        const currentSpeed = this.state.speed / this.characters[this.state.currentCharacter].speed;
        
        if (deltaTime >= currentSpeed) {
            this.update();
            this.draw();
            this.state.lastUpdateTime = currentTime;
        }
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update() {
        this.state.direction = { ...this.state.nextDirection };
        
        // Marcar que la serpiente se está moviendo
        this.state.isMoving = true;
        
        const head = { ...this.state.snake[0] };
        head.x += this.state.direction.x;
        head.y += this.state.direction.y;
        
        // Verificar colisiones con paredes
        if (head.x < 0 || head.x >= this.config.tileCount || 
            head.y < 0 || head.y >= this.config.tileCount) {
            this.gameOver();
            return;
        }
        
        // Verificar colisiones con el cuerpo
        if (this.state.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            this.gameOver();
            return;
        }
        
        this.state.snake.unshift(head);
        
        // Verificar si comió ratón
        if (head.x === this.state.food.x && head.y === this.state.food.y) {
            this.eatMouse();
        } else {
            this.state.snake.pop();
        }
        
        this.updateEffects();
    }
    
    eatMouse() {
        this.state.score += this.config.foodScore;
        this.state.foodCount++;
        this.state.totalMice++;
        
        // Efectos visuales (sin shake de pantalla)
        this.createMouseParticles(this.state.food.x, this.state.food.y);
        // Eliminado: this.shakeScreen(5, 15);
        
        // Sonidos
        this.playSound('squeak');
        this.playSound('eat');
        
        // Verificar nivel
        // Eliminar sistema de niveles - velocidad constante
        // if (this.state.score >= this.state.level * this.config.levelUpScore) {
        //     this.levelUp();
        // }
        
        // Verificar desbloqueos
        this.checkUnlocks();
        
        this.generateFood();
        this.updateUI();
    }
    
    checkUnlocks() {
        Object.keys(this.characters).forEach(characterType => {
            if (!this.characters[characterType].unlocked && 
                !this.state.unlockedCharacters[characterType] &&
                this.state.totalMice >= this.config.unlockCost) {
                // El personaje se desbloqueará al volver al selector
            }
        });
    }
    
    // Método levelUp eliminado - el juego tiene velocidad constante
    
    generateFood() {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * this.config.tileCount),
                y: Math.floor(Math.random() * this.config.tileCount)
            };
        } while (this.state.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        this.state.food = newFood;
    }
    
    createMouseParticles(x, y) {
        const particleCount = 12;
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const speed = 3 + Math.random() * 4;
            
            this.effects.particles.push({
                x: x * this.config.gridSize + this.config.gridSize / 2,
                y: y * this.config.gridSize + this.config.gridSize / 2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                decay: 0.03 + Math.random() * 0.02,
                color: `hsl(${Math.random() * 60 + 20}, 100%, 70%)`,
                type: 'mouse'
            });
        }
    }
    
    gameOver() {
        this.state.isPlaying = false;
        this.state.isGameOver = true;
        
        // Actualizar récord
        if (this.state.score > this.state.highScore) {
            this.state.highScore = this.state.score;
            this.saveHighScore();
        }
        
        // Guardar ratoncitos totales
        this.saveTotalMice();
        
        // Efectos (sin shake)
        this.playSound('gameOver');
        // Eliminado: this.shakeScreen(20, 60);
        
        // Actualizar UI
        this.updateUI();
        this.updateGameStatus('Game Over');
        this.showGameOverOverlay();
        
        // Actualizar botones
        this.elements.startBtn.style.display = 'none';
        this.elements.pauseBtn.style.display = 'none';
        this.elements.restartBtn.style.display = 'inline-flex';
    }
    
    draw() {
        // Limpiar canvas
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Aplicar shake de pantalla
        if (this.effects.screenShake.duration > 0) {
            const shakeX = (Math.random() - 0.5) * this.effects.screenShake.intensity;
            const shakeY = (Math.random() - 0.5) * this.effects.screenShake.intensity;
            this.ctx.save();
            this.ctx.translate(shakeX, shakeY);
        }
        
        // Dibujar fondo con patrón
        this.drawPattern();
        
        // Dibujar ratoncito
        this.drawMouse();
        
        // Dibujar serpiente con personaje
        this.drawSnakeWithCharacter();
        
        // Dibujar partículas
        this.drawParticles();
        
        // Restaurar contexto si hay shake
        if (this.effects.screenShake.duration > 0) {
            this.ctx.restore();
            this.effects.screenShake.duration--;
        }
    }
    
    drawPattern() {
        // Patrón de cuadrícula suave
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i <= this.config.tileCount; i++) {
            const pos = i * this.config.gridSize;
            
            this.ctx.beginPath();
            this.ctx.moveTo(pos, 0);
            this.ctx.lineTo(pos, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, pos);
            this.ctx.lineTo(this.canvas.width, pos);
            this.ctx.stroke();
        }
    }
    
    drawMouse() {
        const x = this.state.food.x * this.config.gridSize;
        const y = this.state.food.y * this.config.gridSize;
        const size = this.config.gridSize;
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        
        // Animación de ratoncito
        const time = Date.now() / 1000;
        const wiggle = Math.sin(time * 4) * 2;
        
        // Cuerpo del ratón
        this.ctx.fillStyle = '#d4a574';
        this.ctx.beginPath();
        this.ctx.ellipse(centerX + wiggle, centerY, size / 3, size / 4, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Cabeza
        this.ctx.fillStyle = '#c19a6b';
        this.ctx.beginPath();
        this.ctx.arc(centerX + wiggle, centerY - size / 6, size / 5, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Orejas
        this.ctx.fillStyle = '#d4a574';
        this.ctx.beginPath();
        this.ctx.ellipse(centerX + wiggle - size / 6, centerY - size / 4, size / 8, size / 6, -0.5, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.ellipse(centerX + wiggle + size / 6, centerY - size / 4, size / 8, size / 6, 0.5, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ojos
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(centerX + wiggle - size / 12, centerY - size / 6, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(centerX + wiggle + size / 12, centerY - size / 6, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Cola
        this.ctx.strokeStyle = '#d4a574';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX + wiggle, centerY + size / 6);
        this.ctx.lineTo(centerX + wiggle * 2, centerY + size / 3);
        this.ctx.stroke();
    }
    
    drawSnakeWithCharacter() {
        const character = this.characters[this.state.currentCharacter];
        
        this.state.snake.forEach((segment, index) => {
            const x = segment.x * this.config.gridSize;
            const y = segment.y * this.config.gridSize;
            const size = this.config.gridSize;
            
            const isHead = index === 0;
            
            // Color simple para depurar
            this.ctx.fillStyle = isHead ? character.color1 : character.color2;
            
            // Dibujar forma según el tipo de segmento
            if (isHead) {
                this.drawSnakeHead(x, y, size, character);
            } else {
                this.drawSnakeBody(x, y, size, index, character);
            }
        });
    }
    
    drawSnakeHead(x, y, size, character) {
        // Versión simplificada para depurar
        this.ctx.fillStyle = character.color1;
        this.ctx.beginPath();
        this.ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ojos simples
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(x + size/3, y + size/3, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(x + size*2/3, y + size/3, 2, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    getDirectionAngle(direction) {
        const directionMap = {
            'up': -Math.PI / 2,
            'down': Math.PI / 2,
            'left': Math.PI,
            'right': 0
        };
        return directionMap[direction] || 0;
    }
    
    drawSnakeBody(x, y, size, index, character) {
        // Versión simple del cuerpo
        this.ctx.fillStyle = character.color2;
        this.ctx.beginPath();
        this.ctx.arc(x + size/2, y + size/2, size/2.5, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawCharacterDetails(x, y, size, character) {
        // Ojos
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(x + size / 3, y + size / 3, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(x + size * 2 / 3, y + size / 3, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(x + size / 3, y + size / 3, 1.5, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(x + size * 2 / 3, y + size / 3, 1.5, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Detalles específicos de personajes
        switch (character.animation) {
            case 'colorChange':
                // Sombrero de payaso
                this.ctx.fillStyle = '#ff69b4';
                this.ctx.fillRect(x + size / 4, y - 2, size / 2, 4);
                break;
                
            case 'speed':
                // Gafas de motorista
                this.ctx.strokeStyle = '#ffd700';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(x + size / 3, y + size / 3, 4, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.beginPath();
                this.ctx.arc(x + size * 2 / 3, y + size / 3, 4, 0, Math.PI * 2);
                this.ctx.stroke();
                break;
                
            case 'pulse':
                // Dientes de cavernícola
                this.ctx.fillStyle = '#fff';
                this.ctx.fillRect(x + size / 2 - 1, y + size / 2, 2, 4);
                break;
        }
    }
    
    adjustColorIntensity(color, intensity) {
        // Función simple para ajustar la intensidad del color
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        
        return `rgb(${Math.floor(r * intensity)}, ${Math.floor(g * intensity)}, ${Math.floor(b * intensity)})`;
    }
    
    drawParticles() {
        this.effects.particles = this.effects.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            
            if (particle.life <= 0) return false;
            
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.life;
            
            if (particle.type === 'mouse') {
                // Dibujar ratoncitos pequeños como partículas
                this.ctx.fillText('🐭', particle.x - 4, particle.y + 4);
            } else {
                this.ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
            }
            
            this.ctx.globalAlpha = 1;
            
            return true;
        });
    }
    
    updateEffects() {
        if (Math.random() < 0.1) {
            this.effects.pulseEffect.active = true;
            this.effects.pulseEffect.intensity = 0.8;
        }
        
        if (this.effects.pulseEffect.intensity > 0) {
            this.effects.pulseEffect.intensity -= 0.05;
        } else {
            this.effects.pulseEffect.active = false;
        }
    }
    
    shakeScreen(intensity, duration) {
        this.effects.screenShake = { intensity, duration };
    }
    
    // Función showLevelUpMessage eliminada - sin niveles
    /*
    showLevelUpMessage() {
        this.showOverlay(`¡Nivel ${this.state.level}!`, `¡Más ratoncitos que cazar!`, 2000);
        setTimeout(() => {
            if (this.state.isPlaying && !this.state.isPaused) {
                this.hideOverlay();
            }
        }, 2000);
    }
    */
    
    showGameOverOverlay() {
        const title = this.state.score === this.state.highScore ? '¡Nuevo Récord!' : '¡Se escaparon los ratoncitos!';
        const message = `Cazaste ${this.state.foodCount} ratoncitos | ${this.state.totalMice} en total`;
        this.showOverlay(title, message);
    }
    
    showOverlay(title, message, duration = null) {
        this.elements.overlayTitle.textContent = title;
        this.elements.overlayMessage.textContent = message;
        this.elements.gameOverlay.style.display = 'flex';
        
        if (duration) {
            setTimeout(() => this.hideOverlay(), duration);
        }
    }
    
    hideOverlay() {
        this.elements.gameOverlay.style.display = 'none';
    }
    
    showMessage(title, message) {
        // Crear un mensaje temporal
        const messageDiv = document.createElement('div');
        messageDiv.className = 'temp-message';
        messageDiv.innerHTML = `
            <h3>${title}</h3>
            <p>${message}</p>
        `;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
    
    updateUI() {
        this.elements.score.textContent = this.state.score.toLocaleString();
        this.elements.highScore.textContent = this.state.highScore.toLocaleString();
        this.elements.foodCount.textContent = this.state.foodCount;
        this.elements.totalMice.textContent = this.state.totalMice.toLocaleString();
        // Actualización de nivel eliminada - velocidad constante
        // this.elements.level.textContent = `Nivel: ${this.state.level}`;
        // Actualización de velocidad eliminada - velocidad constante
        // this.elements.speed.textContent = `Velocidad: ${this.characters[this.state.currentCharacter].speed.toFixed(1)}x`;
    }
    
    updateGameStatus(status) {
        this.elements.gameStatus.textContent = `Estado: ${status}`;
    }
    
    loadHighScore() {
        try {
            return parseInt(localStorage.getItem('snakeHighScore')) || 0;
        } catch (error) {
            return 0;
        }
    }
    
    saveHighScore() {
        try {
            localStorage.setItem('snakeHighScore', this.state.highScore.toString());
        } catch (error) {
            console.warn('No se pudo guardar el récord:', error);
        }
    }
    
    loadTotalMice() {
        try {
            return parseInt(localStorage.getItem('totalMice')) || 0;
        } catch (error) {
            return 0;
        }
    }
    
    saveTotalMice() {
        try {
            localStorage.setItem('totalMice', this.state.totalMice.toString());
        } catch (error) {
            console.warn('No se pudieron guardar los ratoncitos:', error);
        }
    }
    
    loadCurrentCharacter() {
        try {
            return localStorage.getItem('currentCharacter') || 'normal';
        } catch (error) {
            return 'normal';
        }
    }
    
    saveCurrentCharacter(character) {
        try {
            localStorage.setItem('currentCharacter', character);
        } catch (error) {
            console.warn('No se pudo guardar el personaje:', error);
        }
    }
    
    loadUnlockedCharacters() {
        try {
            const saved = localStorage.getItem('unlockedCharacters');
            return saved ? JSON.parse(saved) : { normal: true };
        } catch (error) {
            return { normal: true };
        }
    }
    
    saveUnlockedCharacters() {
        try {
            localStorage.setItem('unlockedCharacters', JSON.stringify(this.state.unlockedCharacters));
        } catch (error) {
            console.warn('No se pudieron guardar los personajes desbloqueados:', error);
        }
    }
}

// Estilos CSS adicionales para el mensaje temporal
const style = document.createElement('style');
style.textContent = `
    .temp-message {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--gradient-dark);
        color: white;
        padding: 2rem;
        border-radius: 15px;
        border: 2px solid var(--primary-color);
        box-shadow: var(--shadow-card);
        z-index: 10000;
        text-align: center;
        animation: slideIn 0.3s ease-out;
    }
    
    .temp-message h3 {
        color: var(--primary-color);
        margin-bottom: 0.5rem;
        font-size: 1.5rem;
    }
    
    .temp-message p {
        color: var(--text-secondary);
        margin: 0;
    }
    
    @keyframes slideIn {
        from { transform: translate(-50%, -60%); opacity: 0; }
        to { transform: translate(-50%, -50%); opacity: 1; }
    }
    
    /* Agregar roundRect polyfill para navegadores que no lo soporten */
    if (!CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
            this.beginPath();
            this.moveTo(x + radius, y);
            this.lineTo(x + width - radius, y);
            this.quadraticCurveTo(x + width, y, x + width, y + radius);
            this.lineTo(x + width, y + height - radius);
            this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
            this.lineTo(x + radius, y + height);
            this.quadraticCurveTo(x, y + height, x, y + height - radius);
            this.lineTo(x, y + radius);
            this.quadraticCurveTo(x, y, x + radius, y);
            this.closePath();
        };
    }
`;
document.head.appendChild(style);

// Inicializar el juego
document.addEventListener('DOMContentLoaded', () => {
    window.snakeGame = new SnakeAventura();
});