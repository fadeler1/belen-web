// ==========================================================================
// CONFIGURACIÓN AVANZADA DEL MOTOR FÍSICO (Spring Physics & Dinámica Senior)
// ==========================================================================
const engineConfig = {
    maxVelocity: 2,              // 4 Freno de velocidad terminal (px/ms) para evitar latigazos
    flightFriction: 0.86,        // 0.86 Mayor fricción en el aire (frena los rebotes de forma inmediata y madura)
    dragFriction: 0.35,          // 0.25 Fricción de arrastre táctil ultra-suave
    renderSmoothing: 0.12,       // 0.12 Interpolación visual altamente fluida (butter smooth)
    mouseWheelTimeout: 80,       // ms - Ventana de estabilización de rueda del ratón

    // Parámetros de Swipe & Resorte Magnético (Spring Physics)
    swipeSoftThreshold: 0.15,    // 0.15px/ms - Velocidad mínima para interpretar un deslizamiento de sección
    swipeVelocityThreshold: 0.6, // px/ms - Velocidad para permitir inercia libre (coasting prolongado)
    springStiffness: 0.0002,     // 0.0022 Constante de rigidez de resorte más suave y relajada (snap sobrio)
    freeScrollTolerance: 100     // 180px - Tolerancia central en módulos altos para desactivar el snap
};

// Desactivar restauración automática de scroll nativo para evitar interferencias
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

// ==========================================================================
// MOTOR FÍSICO HÍBRIDO CON SPRING PHYSICS
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('physicsRoot');
    const track = document.getElementById('physicsTrack');

    const disablePhysics = !root || !track || root.getAttribute('data-no-motor') === 'true';

    if (disablePhysics) {
        if (root) {
            root.style.overflow = 'auto';
            root.style.position = 'static';
            root.style.height = 'auto';
        }
        if (track) {
            track.style.position = 'static';
            track.style.transform = 'none';
        }
        document.body.style.overflow = '';
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'auto';
        }
        console.log("Motor físico de scroll desactivado en esta página.");
    }

    let currentY = 0;                  // Posición visual suavizada en pantalla
    let targetY = 0;                   // Posición física de destino
    let velocityY = 0;                 // Velocidad instantánea actual (px/ms)
    let isDragging = false;            // ¿Usuario arrastrando activamente?
    let activeSpringTarget = null;     // Destino forzado por atracción magnética de resorte

    let startY = 0;                    // Y inicial al hacer touch/mouse down
    let startX = 0;                    // X inicial al hacer touch down (tolerancia horizontal)
    let lastY = 0;                     // Último Y registrado en movimiento
    let lastTimestamp = 0;             // Última marca de tiempo en ms
    let dragStartY = 0;                // Y inicial del track al iniciar arrastre

    let maxScroll = 0;                 // Límite físico inferior de desplazamiento
    let navOffset = 0;                 // Alto del navbar para encuadres perfectos
    let gravityWells = [];             // Puntos óptimos de atracción magnética calculados

    let isMouseDragging = false;       // ¿Arrastrando con el ratón?
    let isWheeling = false;            // ¿Usuario usando la rueda del ratón?
    let wheelTimeout = null;           // Control de inercia de rueda
    let isCoasting = false;            // ¿En estado de vuelo libre inercial?

    let isLoopActive = false;          // Estado de activación del bucle de físicas
    let animationFrameId = null;       // ID de requestAnimationFrame para control de ciclo
    const disableSnap = root ? (root.hasAttribute('data-no-snap') || root.getAttribute('data-no-snap') === 'true') : false;

    let lastFrameTime = 0;             // Último timestamp en physicsLoop para delta time
    let isPhysicsSuspended = false;    // Control de suspensión del motor físico (modales, etc.)

    function startPhysicsLoop() {
        if (disablePhysics || isPhysicsSuspended) return;
        if (!isLoopActive) {
            isLoopActive = true;
            lastFrameTime = performance.now();
            animationFrameId = requestAnimationFrame(physicsLoop);
        }
    }

    // ----------------------------------------------------------------------
    // CÁLCULO DINÁMICO DE MÉTRICAS Y POZOS DE GRAVEDAD (CON FUSIÓN LÓGICA)
    // ----------------------------------------------------------------------
    function calculateMetrics() {
        if (disablePhysics) return;
        const navBar = document.querySelector('.navBar');
        navOffset = navBar ? navBar.offsetHeight : 0;
        maxScroll = track.offsetHeight - window.innerHeight;

        const modules = Array.from(document.querySelectorAll('.snapModule'));
        const windowHeight = window.innerHeight - navOffset;
        const logicalModules = [];

        // Fusión dinámica de módulos de Título + Contenido consecutivos
        for (let i = 0; i < modules.length; i++) {
            const current = modules[i];
            const next = modules[i + 1];

            // Comprobar si la clase actual corresponde a un título
            const isTitle = Array.from(current.classList).some(cls => cls.endsWith('Title') || cls.includes('Title'));

            if (isTitle && next) {
                // Fusionar el Título y su Contenido inmediato en un único bloque lógico
                const combinedHeight = (next.offsetTop + next.offsetHeight) - current.offsetTop;
                logicalModules.push({
                    offsetTop: current.offsetTop,
                    offsetHeight: combinedHeight,
                    isLong: combinedHeight > windowHeight * 1.2
                });
                i++; // Saltar la sección de contenido ya integrada
            } else {
                // Módulo independiente estándar
                logicalModules.push({
                    offsetTop: current.offsetTop,
                    offsetHeight: current.offsetHeight,
                    isLong: current.offsetHeight > windowHeight * 1.2
                });
            }
        }

        const newWells = [];
        logicalModules.forEach(mod => {
            const yStart = mod.offsetTop - navOffset;
            const h = mod.offsetHeight;
            const yEnd = yStart + h - windowHeight;

            if (mod.isLong) {
                // Módulo lógico largo: posee entrada superior y salida inferior
                newWells.push(Math.max(0, Math.min(yStart, maxScroll)));
                newWells.push(Math.max(0, Math.min(yEnd, maxScroll)));
            } else {
                // Módulo lógico corto: solo entrada superior
                newWells.push(Math.max(0, Math.min(yStart, maxScroll)));
            }
        });

        // Asegurar que el final absoluto (Footer completo) sea siempre un pozo magnético
        newWells.push(maxScroll);

        // Limpiar duplicados matemáticos cercanos (dentro de 2px de diferencia) y ordenar
        newWells.sort((a, b) => a - b);
        gravityWells = newWells.filter((well, idx, arr) => {
            return idx === 0 || Math.abs(well - arr[idx - 1]) > 2;
        });
        startPhysicsLoop();
    }

    let resizeTimeout = null;
    function debouncedResize() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            calculateMetrics();
        }, 100);
    }

    if (!disablePhysics) {
        calculateMetrics();
        window.addEventListener('resize', debouncedResize);
        window.addEventListener('load', calculateMetrics);
        window.addEventListener('scrollPhysicsTo', (e) => {
            if (e.detail && typeof e.detail.y === 'number') {
                targetY = Math.max(0, Math.min(e.detail.y, maxScroll));
                activeSpringTarget = targetY; // Forzar resorte
                startPhysicsLoop();
            }
        });
    }

    // ----------------------------------------------------------------------
    // EVALUACIÓN DE ZONAS LIBRES (FREE-SCROLL ZONES CON FUSIÓN LÓGICA)
    // ----------------------------------------------------------------------
    function isInFreeScrollZone(y) {
        const windowHeight = window.innerHeight - navOffset;
        const modules = Array.from(document.querySelectorAll('.snapModule'));
        const logicalModules = [];

        // Mismo agrupamiento para consistencia matemática perfecta
        for (let i = 0; i < modules.length; i++) {
            const current = modules[i];
            const next = modules[i + 1];
            const isTitle = Array.from(current.classList).some(cls => cls.endsWith('Title') || cls.includes('Title'));

            if (isTitle && next) {
                const combinedHeight = (next.offsetTop + next.offsetHeight) - current.offsetTop;
                logicalModules.push({
                    offsetTop: current.offsetTop,
                    offsetHeight: combinedHeight,
                    isLong: combinedHeight > windowHeight * 1.2
                });
                i++;
            } else {
                logicalModules.push({
                    offsetTop: current.offsetTop,
                    offsetHeight: current.offsetHeight,
                    isLong: current.offsetHeight > windowHeight * 1.2
                });
            }
        }

        for (const mod of logicalModules) {
            if (mod.isLong) {
                const yStart = mod.offsetTop - navOffset;
                const h = mod.offsetHeight;
                const yEnd = yStart + h - windowHeight;

                // ==========================================================
                // SISTEMA DE CONTROL DE SNAP Y ZONA LIBRE (INTERCAMBIABLE)
                // ==========================================================
                // [OPCIÓN 2] Alineación magnética sutil en extremos (60px)
                const margin = Math.min(60, (yEnd - yStart) * 0.1);
                const freeScrollStart = yStart + margin;
                const freeScrollEnd = yEnd - margin;

                // [OPCIÓN 1] Desconexión absoluta del snap interno (comentar Opción 2 arriba para usar esta)
                // const freeScrollStart = yStart;
                // const freeScrollEnd = yEnd;

                if (y >= freeScrollStart && y <= freeScrollEnd) {
                    return true;
                }
            }
        }
        return false;
    }

    // ----------------------------------------------------------------------
    // LOCALIZACIÓN DEL POZO DE GRAVEDAD MÁS CERCANO
    // ----------------------------------------------------------------------
    function getClosestWell(y) {
        if (gravityWells.length === 0) return y;
        let closest = gravityWells[0];
        let minDist = Math.abs(y - closest);

        for (let i = 1; i < gravityWells.length; i++) {
            const dist = Math.abs(y - gravityWells[i]);
            if (dist < minDist) {
                minDist = dist;
                closest = gravityWells[i];
            }
        }
        return closest;
    }

    // ----------------------------------------------------------------------
    // GESTIÓN DE FINALIZACIÓN DE ARRASTRE (Táctil / Ratón)
    // ----------------------------------------------------------------------
    function handleDragEnd() {
        isDragging = false;
        isMouseDragging = false;

        const speed = Math.abs(velocityY);
        const inFreeScroll = isInFreeScrollZone(targetY);

        if (speed > engineConfig.swipeVelocityThreshold) {
            // Coasting (Vuelo libre con inercia): dejamos volar al motor
            activeSpringTarget = null;
            isCoasting = true;
        } else if (speed > engineConfig.swipeSoftThreshold) {
            // Swipe Suave: Salto direccionado orgánico al siguiente/previo pozo
            if (inFreeScroll) {
                // Si el usuario hace un swipe suave estando dentro de las tarjetas, no lo forzamos a saltar de sección,
                // sino que le permitimos un coasting (desplazamiento libre con inercia natural suave).
                activeSpringTarget = null;
                isCoasting = true;
            } else {
                let targetWell = null;
                if (velocityY > 0) {
                    // Desplazando hacia abajo (avanzar contenido)
                    targetWell = gravityWells.find(w => w > dragStartY + 10);
                } else {
                    // Desplazando hacia arriba (retroceder contenido)
                    for (let i = gravityWells.length - 1; i >= 0; i--) {
                        if (gravityWells[i] < dragStartY - 10) {
                            targetWell = gravityWells[i];
                            break;
                        }
                    }
                }

                if (targetWell !== null && targetWell !== undefined) {
                    activeSpringTarget = Math.max(0, Math.min(targetWell, maxScroll));
                } else {
                    activeSpringTarget = getClosestWell(targetY);
                }
            }
        } else {
            // Arrastre Lento (Settle down): Snap al más cercano si no estamos en Zona Libre
            if (inFreeScroll) {
                activeSpringTarget = null;
            } else {
                activeSpringTarget = getClosestWell(targetY);
            }
        }
        startPhysicsLoop();
    }

    // ----------------------------------------------------------------------
    // MANEJADORES DE EVENTOS TÁCTILES
    // ----------------------------------------------------------------------
    if (!disablePhysics) {
        root.addEventListener('touchstart', (e) => {
            isDragging = true;
            isCoasting = false;
            activeSpringTarget = null; // Detener cualquier snap activo

            startY = e.touches[0].clientY;
            startX = e.touches[0].clientX;
            lastY = startY;
            lastTimestamp = performance.now();
            velocityY = 0;
            dragStartY = currentY;
            startPhysicsLoop();
        }, { passive: false });

        root.addEventListener('touchmove', (e) => {
            if (!isDragging) return;

            const currentTouchX = e.touches[0].clientX;
            const currentTouchY = e.touches[0].clientY;
            const deltaX = currentTouchX - startX;
            const deltaY = currentTouchY - lastY;
            const totalDeltaY = currentTouchY - startY;

            // Tolerancia horizontal para respetar gestos deslizantes del Hero Slider
            if (Math.abs(deltaX) > Math.abs(totalDeltaY) && Math.abs(deltaX) > 10) {
                isDragging = false;
                return;
            }

            e.preventDefault();

            const currentTimestamp = performance.now();
            const deltaTime = currentTimestamp - lastTimestamp;

            targetY -= deltaY;

            // Efecto liga (rubber-banding) controlado en extremos superiores/inferiores
            if (targetY < 0) targetY = targetY * 0.5;
            if (targetY > maxScroll) targetY = maxScroll + ((targetY - maxScroll) * 0.5);

            if (deltaTime > 0) {
                velocityY = -deltaY / deltaTime;
                if (velocityY > engineConfig.maxVelocity) velocityY = engineConfig.maxVelocity;
                if (velocityY < -engineConfig.maxVelocity) velocityY = -engineConfig.maxVelocity;
            }

            lastY = currentTouchY;
            lastTimestamp = currentTimestamp;
            startPhysicsLoop();
        }, { passive: false });

        root.addEventListener('touchend', () => {
            if (isDragging) handleDragEnd();
        });

        // ----------------------------------------------------------------------
        // MANEJADORES DE EVENTOS DE MOUSE
        // ----------------------------------------------------------------------
        root.addEventListener('mousedown', (e) => {
            isMouseDragging = true;
            isDragging = true;
            isCoasting = false;
            activeSpringTarget = null;

            startY = e.clientY;
            lastY = startY;
            lastTimestamp = performance.now();
            velocityY = 0;
            dragStartY = currentY;
            startPhysicsLoop();
        });

        window.addEventListener('mousemove', (e) => {
            if (!isMouseDragging) return;
            e.preventDefault();

            const currentMouseY = e.clientY;
            const currentTimestamp = performance.now();
            const deltaY = currentMouseY - lastY;
            const deltaTime = currentTimestamp - lastTimestamp;

            targetY -= deltaY;

            if (targetY < 0) targetY = targetY * 0.5;
            if (targetY > maxScroll) targetY = maxScroll + ((targetY - maxScroll) * 0.5);

            if (deltaTime > 0) {
                velocityY = -deltaY / deltaTime;
                if (velocityY > engineConfig.maxVelocity) velocityY = engineConfig.maxVelocity;
                if (velocityY < -engineConfig.maxVelocity) velocityY = -engineConfig.maxVelocity;
            }

            lastY = currentMouseY;
            lastTimestamp = currentTimestamp;
            startPhysicsLoop();
        });

        window.addEventListener('mouseup', () => {
            if (isMouseDragging) handleDragEnd();
        });

        // ----------------------------------------------------------------------
        // MANEJADOR DE RUEDA DE RATÓN (WHEEL GLIDE)
        // ----------------------------------------------------------------------
        root.addEventListener('wheel', (e) => {
            e.preventDefault();

            activeSpringTarget = null;
            isCoasting = false;
            isWheeling = true;

            targetY += e.deltaY;

            if (targetY < 0) targetY = 0;
            if (targetY > maxScroll) targetY = maxScroll;

            clearTimeout(wheelTimeout);
            wheelTimeout = setTimeout(() => {
                isWheeling = false;
            }, engineConfig.mouseWheelTimeout);

            startPhysicsLoop();
        }, { passive: false });
    }

    // ----------------------------------------------------------------------
    // BUCLE DE INTEGRACIÓN FÍSICA CONSTANTE (SPRING PHYSICS LOOP)
    // ----------------------------------------------------------------------
    function physicsLoop(currentTime) {
        if (!track) return;
        if (isPhysicsSuspended) {
            isLoopActive = false;
            animationFrameId = null;
            return;
        }

        // Si es el primer frame después de despertar, inicializar lastFrameTime
        if (!lastFrameTime) {
            lastFrameTime = currentTime || performance.now();
        }

        const now = currentTime || performance.now();
        const deltaTime = Math.min(now - lastFrameTime, 100); // Clampear a 100ms máx para evitar saltos gigantescos por lag
        lastFrameTime = now;

        const dt = deltaTime / 16.67; // Factor de escala con base en 60fps (16.67ms)
        let needsMoreFrames = false;

        if (isDragging) {
            // Modo interactivo: el renderizador visual sigue al dedo/cursor con fricción
            currentY += (targetY - currentY) * (1 - Math.pow(1 - engineConfig.dragFriction, dt));
            needsMoreFrames = true;
        } else {
            // Vuelo libre y fuerzas de Gravedad / Resorte magnético
            targetY += velocityY * deltaTime;
            velocityY *= Math.pow(engineConfig.flightFriction, dt);

            // Clampeo absoluto fuera de límites
            if (targetY < 0) {
                targetY = 0;
                velocityY = 0;
                activeSpringTarget = null;
            }
            if (targetY > maxScroll) {
                targetY = maxScroll;
                velocityY = 0;
                activeSpringTarget = null;
            }

            const speed = Math.abs(velocityY);
            const inFreeScroll = isInFreeScrollZone(targetY);

            // Determinación de destino para el resorte
            let springTarget = null;

            if (activeSpringTarget !== null) {
                springTarget = activeSpringTarget;
            } else if (!disableSnap && !inFreeScroll && !isWheeling) {
                // Atrapar solo si la inercia del scroll es baja
                if (speed < 0.8) {
                    springTarget = getClosestWell(targetY);
                }
            }

            // Aplicación del sistema de amortiguación magnética (Spring System)
            if (springTarget !== null) {
                const springForce = (springTarget - targetY) * engineConfig.springStiffness;
                velocityY += springForce * dt;

                // Anclaje milimétrico final al estabilizarse
                if (Math.abs(targetY - springTarget) < 0.5 && speed < 0.01) {
                    targetY = springTarget;
                    velocityY = 0;
                    activeSpringTarget = null;
                }
            }

            // Suavizado visual butter-smooth
            currentY += (targetY - currentY) * (1 - Math.pow(1 - engineConfig.renderSmoothing, dt));

            // Verificar si el movimiento aún es significativo
            const diff = Math.abs(targetY - currentY);
            const isMoving = speed > 0.001 || diff > 0.01;

            if (isMoving || isWheeling || isCoasting || activeSpringTarget !== null) {
                needsMoreFrames = true;
            } else {
                // Estabilización absoluta final en reposo
                currentY = targetY;
                velocityY = 0;
                isCoasting = false;
            }
        }

        track.style.transform = `translateY(${-currentY}px)`;

        if (needsMoreFrames) {
            animationFrameId = requestAnimationFrame(physicsLoop);
        } else {
            isLoopActive = false;
            animationFrameId = null;
            lastFrameTime = 0; // reset
        }
    }

    // ==========================================================================
    // LÓGICA DEL HERO SLIDER (Fase 3)
    // ==========================================================================
    const heroSliderConfig = {
        autoplayTime: 6000, //6000
        swipeThreshold: 50 // px
    };

    const heroCards = Array.from(document.querySelectorAll('.modHeroCard'));
    const heroPreviews = Array.from(document.querySelectorAll('.heroPreview'));
    const progressBar = document.querySelector('.heroProgressBar');
    const heroContainer = document.querySelector('.modHero');

    if (heroCards.length > 0) {
        let currentHeroIndex = 0;
        let heroAutoplayTimer = null;
        let isHeroSwiping = false;
        let heroStartX = 0;
        let heroStartY = 0;
        let heroCurrentX = 0;
        let heroIsHorizontal = null;

        function updateHeroSlider(newIndex) {
            currentHeroIndex = newIndex;
            if (currentHeroIndex >= heroCards.length) currentHeroIndex = 0;
            if (currentHeroIndex < 0) currentHeroIndex = heroCards.length - 1;

            const nextIndex = (currentHeroIndex + 1) % heroCards.length;

            heroCards.forEach((card, idx) => {
                // Reset inline styles applied by swiping
                card.style.transform = '';
                card.style.transition = '';
                card.style.opacity = '';

                card.classList.remove('modHeroCard--active', 'modHeroCard--next');

                if (idx === currentHeroIndex) {
                    card.classList.add('modHeroCard--active');
                } else if (idx === nextIndex) {
                    card.classList.add('modHeroCard--next');
                }
            });

            heroPreviews.forEach((preview, idx) => {
                if (idx === currentHeroIndex) {
                    preview.classList.add('heroPreview--active');
                } else {
                    preview.classList.remove('heroPreview--active');
                }
            });

            resetProgressBar();
            startHeroAutoplay();
        }

        function resetProgressBar() {
            if (progressBar) {
                progressBar.style.animation = 'none';
                progressBar.offsetHeight; /* trigger reflow */
                progressBar.style.animation = `progressFill ${heroSliderConfig.autoplayTime}ms linear infinite`;
                progressBar.style.animationPlayState = 'running';
            }
        }

        function startHeroAutoplay() {
            clearInterval(heroAutoplayTimer);
            heroAutoplayTimer = setInterval(() => {
                updateHeroSlider(currentHeroIndex + 1);
            }, heroSliderConfig.autoplayTime);
        }

        // Eventos Click en Previews (Desktop)
        heroPreviews.forEach((preview, idx) => {
            preview.addEventListener('click', () => {
                updateHeroSlider(idx);
            });
        });

        // Lógica Touch (Móvil - Tinder Swipe Híbrido)
        if (heroContainer) {
            heroContainer.addEventListener('touchstart', (e) => {
                isHeroSwiping = true;
                heroStartX = e.touches[0].clientX;
                heroStartY = e.touches[0].clientY;
                heroCurrentX = heroStartX;
                heroIsHorizontal = null;

                clearInterval(heroAutoplayTimer);
                if (progressBar) progressBar.style.animationPlayState = 'paused';

                const activeCard = heroCards[currentHeroIndex];
                if (activeCard) activeCard.style.transition = 'none';
            }, { passive: true });

            heroContainer.addEventListener('touchmove', (e) => {
                if (!isHeroSwiping) return;

                heroCurrentX = e.touches[0].clientX;
                const currentY = e.touches[0].clientY;
                const deltaX = heroCurrentX - heroStartX;
                const deltaY = currentY - heroStartY;

                // Determinar dirección en los primeros 5 píxeles de movimiento
                if (heroIsHorizontal === null && (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5)) {
                    if (Math.abs(deltaX) > Math.abs(deltaY)) {
                        heroIsHorizontal = true;
                    } else {
                        heroIsHorizontal = false;
                    }
                }

                if (heroIsHorizontal) {
                    e.preventDefault(); // Prevenir scroll nativo o warnings
                    e.stopPropagation(); // Ocultar el evento al root de físicas verticales

                    const activeCard = heroCards[currentHeroIndex];
                    if (activeCard) {
                        const rotation = deltaX * 0.05;
                        const op = Math.max(0.3, 1 - Math.abs(deltaX) / window.innerWidth);
                        activeCard.style.transform = `translateX(${deltaX}px) rotate(${rotation}deg)`;
                        activeCard.style.opacity = op;
                    }
                }
            }, { passive: false });

            heroContainer.addEventListener('touchend', (e) => {
                if (!isHeroSwiping) return;
                isHeroSwiping = false;

                const deltaX = heroCurrentX - heroStartX;
                const activeCard = heroCards[currentHeroIndex];

                if (activeCard) {
                    activeCard.style.transition = 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';

                    if (heroIsHorizontal && Math.abs(deltaX) > heroSliderConfig.swipeThreshold) {
                        // Swipe Exitoso
                        if (deltaX < 0) {
                            updateHeroSlider(currentHeroIndex + 1); // Izquierda -> Siguiente
                        } else {
                            updateHeroSlider(currentHeroIndex - 1); // Derecha -> Anterior
                        }
                    } else {
                        // Vuelve a su lugar (Swipe abortado o era movimiento vertical)
                        activeCard.style.transform = '';
                        activeCard.style.opacity = '';
                        startHeroAutoplay();
                        if (progressBar) progressBar.style.animationPlayState = 'running';
                    }
                }
            });
        }

        // Iniciar
        updateHeroSlider(0);
    }

    // ==========================================================================
    // CONTROLADOR DE CANTIDADES GENÉRICO Y UNIVERSAL (PREPARADO PARA EL CHECKOUT)
    // ==========================================================================
    document.addEventListener('click', (e) => {
        const btnMas = e.target.closest('.btn-mas');
        const btnMenos = e.target.closest('.btn-menos');

        if (btnMas) {
            const container = btnMas.closest('[class*="control"], .cantcontrolShopcart, .cantcontrolProduct, .cantidad-control');
            if (container) {
                const input = container.querySelector('input[type="number"], input');
                if (input) {
                    input.value = parseInt(input.value || 0) + 1;
                }
            }
        }

        if (btnMenos) {
            const container = btnMenos.closest('[class*="control"], .cantcontrolShopcart, .cantcontrolProduct, .cantidad-control');
            if (container) {
                const input = container.querySelector('input[type="number"], input');
                if (input) {
                    const min = parseInt(input.getAttribute('min') || 0);
                    const currentVal = parseInt(input.value || 0);
                    if (currentVal > min) {
                        input.value = currentVal - 1;
                    }
                }
            }
        }
    });

    // ==========================================================================
    // SELECTOR DE OPCIONES DE ENTREGA (.servdeliveryCont -> .deliveryOption)
    // ==========================================================================
    document.addEventListener('click', (e) => {
        const option = e.target.closest('.servdeliveryCont .deliveryOption');
        if (!option) return;

        const container = option.closest('.servdeliveryCont');
        if (!container) return;

        container.querySelectorAll('.deliveryOption').forEach(el => el.classList.remove('deliveryHighlight'));
        option.classList.add('deliveryHighlight');
    });

    // ==========================================================================
    // CONTROLADOR DEL CARRITO DE COMPRAS (.shopCart) - DELEGACIÓN TÁCTIL
    // ==========================================================================
    const shopCart = document.querySelector('.shopCart');

    // 1. Funciones de Control de Estado
    function openCart() {
        if (shopCart) {
            shopCart.classList.add('active');
            document.body.style.overflow = 'hidden'; // Bloquear el scroll de físicas del cuerpo si está abierto
            isPhysicsSuspended = true;
            velocityY = 0; // Detener inercia inmediatamente
        }
    }

    function closeCart() {
        if (shopCart) {
            shopCart.classList.remove('active');
            document.body.style.overflow = ''; // Restaurar scroll
            isPhysicsSuspended = false;
            startPhysicsLoop();
        }
    }

    // 2. Delegación de Eventos para Abrir el Carrito (Espacio para agregar infinitos botones)
    document.addEventListener('click', (e) => {
        // Abre el carrito si se hace clic en .cartBottom o en cualquier botón/enlace configurado para abrirlo
        const trigger = e.target.closest('.cartBottom, .btn-open-cart, [data-open-cart]');
        if (trigger) {
            e.preventDefault();
            openCart();
        }
    });

    // 3. Delegación de Eventos para Cerrar el Carrito (Botón y Área Externa)
    document.addEventListener('click', (e) => {
        // Cerrar al hacer clic en el botón de cierre (Cerrar X)
        if (e.target.closest('.shopcartClose')) {
            closeCart();
            return;
        }
        // Cerrar al hacer clic en el fondo difuminado oscuro pero fuera del contenedor del carrito
        if (shopCart && e.target === shopCart) {
            closeCart();
        }
    });

    // 4. Soporte para Tecla Escape (UX Premium)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && shopCart && shopCart.classList.contains('active')) {
            closeCart();
        }
    });

    // ==========================================================================
    // CONTROLADOR DEL MODULO DE LOGIN (.loginModule)
    // ==========================================================================
    const loginModule = document.querySelector('.loginModule');

    function setLoginSlide(slideIndex) {
        const track = document.querySelector('.loginSliderTrack');
        if (track) {
            const translatePercent = -slideIndex * 33.3333;
            track.style.transform = `translateX(${translatePercent}%)`;
        }

        const tabs = document.querySelector('.loginTabs');
        if (tabs) {
            if (slideIndex === 2) {
                // Pantalla de éxito: ocultar pestañas
                tabs.style.opacity = '0';
                tabs.style.pointerEvents = 'none';
                setTimeout(() => {
                    if (tabs.style.opacity === '0') {
                        tabs.style.display = 'none';
                    }
                }, 300);
            } else {
                tabs.style.display = 'flex';
                setTimeout(() => {
                    tabs.style.opacity = '1';
                    tabs.style.pointerEvents = 'auto';
                }, 10);

                const tabButtons = tabs.querySelectorAll('.loginTab');
                tabButtons.forEach((btn, idx) => {
                    if (idx === slideIndex) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
            }
        }
    }

    function openLogin() {
        if (loginModule) {
            setLoginSlide(0);
            loginModule.classList.add('active');
            document.body.style.overflow = 'hidden';
            isPhysicsSuspended = true;
            velocityY = 0; // Detener inercia inmediatamente
        }
    }

    function closeLogin() {
        if (loginModule) {
            loginModule.classList.remove('active');
            document.body.style.overflow = '';
            isPhysicsSuspended = false;
            startPhysicsLoop();
            setTimeout(() => {
                setLoginSlide(0);
                const loginForm = document.getElementById('loginForm');
                const registerForm = document.getElementById('registerForm');
                if (loginForm) loginForm.reset();
                if (registerForm) registerForm.reset();
            }, 400);
        }
    }

    // Manejar el envío del formulario de ingreso
    document.addEventListener('submit', (e) => {
        if (e.target.id === 'loginForm') {
            e.preventDefault();

            const emailInput = document.getElementById('loginEmail');
            let displayName = 'María Teresa'; // fallback
            if (emailInput && emailInput.value) {
                const parts = emailInput.value.split('@');
                displayName = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
            }

            const successMainTitle = document.getElementById('successMainTitle');
            const successDisplayName = document.getElementById('successDisplayName');
            if (successMainTitle) successMainTitle.textContent = '¡Acceso Exitoso!';
            if (successDisplayName) successDisplayName.textContent = displayName;

            const navGreetings = document.querySelectorAll('.greetingName');
            navGreetings.forEach(greet => {
                greet.textContent = displayName;
            });

            setLoginSlide(2);
        }
    });

    // Manejar el envío del formulario de registro
    document.addEventListener('submit', (e) => {
        if (e.target.id === 'registerForm') {
            e.preventDefault();

            const nameInput = document.getElementById('registerName');
            let displayName = nameInput && nameInput.value ? nameInput.value.trim() : 'María Teresa';

            if (displayName) {
                displayName = displayName.split(' ')[0];
            }

            const successMainTitle = document.getElementById('successMainTitle');
            const successDisplayName = document.getElementById('successDisplayName');
            if (successMainTitle) successMainTitle.textContent = '¡Registro Exitoso!';
            if (successDisplayName) successDisplayName.textContent = displayName;

            const navGreetings = document.querySelectorAll('.greetingName');
            navGreetings.forEach(greet => {
                greet.textContent = displayName;
            });

            setLoginSlide(2);
        }
    });

    // Alternar visibilidad de contraseña
    document.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('.loginPasswordToggle');
        if (toggleBtn) {
            const input = toggleBtn.closest('.loginInputGroup').querySelector('.loginInputField');
            const icon = toggleBtn.querySelector('i');
            if (input && icon) {
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('bi-eye');
                    icon.classList.add('bi-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('bi-eye-slash');
                    icon.classList.add('bi-eye');
                }
            }
        }
    });

    // Manejar clics de pestañas (Ingresar / Registrarse)
    document.addEventListener('click', (e) => {
        const tab = e.target.closest('.loginTab');
        if (tab) {
            const container = tab.closest('.loginTabs');
            if (container) {
                const targetTab = tab.getAttribute('data-tab');
                if (targetTab === 'login') {
                    setLoginSlide(0);
                } else if (targetTab === 'register') {
                    setLoginSlide(1);
                }
            }
        }
    });

    // Escuchar eventos para abrir el módulo de login
    document.addEventListener('click', (e) => {
        if (e.target.closest('.accessclientBtn')) {
            e.preventDefault();
            openLogin();
        }
    });

    // Escuchar eventos para cerrar el módulo de login
    document.addEventListener('click', (e) => {
        if (e.target.closest('.loginCloseBtn') || e.target.closest('.successCloseBtn')) {
            closeLogin();
            return;
        }
        if (loginModule && e.target === loginModule) {
            closeLogin();
        }
    });

    // Tecla Escape para cerrar el módulo de login
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && loginModule && loginModule.classList.contains('active')) {
            closeLogin();
        }
    });

    // ==========================================================================
    // SISTEMA DE SUGERENCIAS DE BÚSQUEDA (Dropdown Suggestion)
    // ==========================================================================
    const searchInputs = document.querySelectorAll('.searchInput');
    const mockSuggestions = [
        {
            name: "Aspirina 500mg 40 Comprimidos",
            brand: "Aspirina",
            price: 3999,
            listPrice: 4999,
            discount: 20,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/800355/01.jpg",
            href: "producto.html"
        },
        {
            name: "Aspirador Nasal Eléctrico Digitemp",
            brand: "Digitemp",
            price: 7199,
            listPrice: 11999,
            discount: 40,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/57019/01.jpg",
            href: "producto.html"
        },
        {
            name: "Aspirina 100mg 42 Comprimidos",
            brand: "Aspirina",
            price: 4719,
            listPrice: 5899,
            discount: 20,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/800355/01.jpg",
            href: "producto.html"
        },
        {
            name: "Dove Serum Corporal Ex Asp Pantenol 200ml",
            brand: "Dove",
            price: 4778,
            listPrice: 8099,
            discount: 41,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/67406/03.jpg",
            href: "producto.html"
        },
        {
            name: "Aspirina Forte 650 Mg. 10 Comprimidos",
            brand: "Aspirina",
            price: 2199,
            listPrice: 2499,
            discount: 12,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/800355/01.jpg",
            href: "producto.html"
        },
        {
            name: "KAPH 1% UNG.OFT.5G",
            brand: "ANDROMACO",
            price: 3990,
            listPrice: 6990,
            discount: 43,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/800355/01.jpg",
            href: "producto.html"
        },
        {
            name: "Libraxin Clordiazepoxido 5 mg 30 Grageas",
            brand: "PASTEUR",
            price: 1000,
            listPrice: 23571,
            discount: 96,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/57019/01.jpg",
            href: "producto.html"
        },
        {
            name: "Lirex Tibolona 2,5 mg 30 Comprimidos",
            brand: "ZERICUM S.P.A",
            price: 25272,
            listPrice: 31590,
            discount: 20,
            imageUrl: "https://res.cloudinary.com/vm3eegsl/image/upload/products/67406/03.jpg",
            href: "producto.html"
        }
    ];

    const mockCategorySuggestions = [
        { phrase: "aspirador nasal", categories: ["Infantil y Mamá", "Marcas Exclusivas"] },
        { phrase: "aspirador", categories: ["Infantil y Mamá", "Marcas Exclusivas"] },
        { phrase: "aspirina", categories: ["Medicamentos", "Bioequivalentes"] },
        { phrase: "aspen", categories: ["Medicamentos"] },
        { phrase: "paracetamol", categories: ["Medicamentos", "Bioequivalentes"] },
        { phrase: "ibuprofeno", categories: ["Medicamentos", "Fiebre y Dolor"] },
        { phrase: "antigripal", categories: ["Medicamentos", "Invierno"] }
    ];

    function renderCategoryListHTML(query, filteredProducts) {
        if (!query.trim()) {
            return `
                <div class="searchCategorySection">
                    <span class="searchCategorySecTitle">Sugerencias</span>
                    <ul class="searchCategoryListItems">
                        <li>
                            <span class="searchSuggestPhrase">Aspirina</span>
                            <div class="searchSuggestCatLink">en <a href="categoria.html?cat=Medicamentos">Medicamentos</a></div>
                        </li>
                        <li>
                            <span class="searchSuggestPhrase">Aspirador nasal</span>
                            <div class="searchSuggestCatLink">en <a href="categoria.html?cat=Infantil%20y%20Mam%C3%A1">Infantil y Mamá</a></div>
                        </li>
                    </ul>
                </div>
                <div class="searchCategorySection">
                    <span class="searchCategorySecTitle">Marcas destacadas</span>
                    <ul class="searchCategoryListItems">
                        <li class="searchBrandItem">&#43; ASPEN (1)</li>
                        <li class="searchBrandItem">&#43; ASPIRINA (3)</li>
                        <li class="searchBrandItem">&#43; ANDROMACO (2)</li>
                    </ul>
                </div>
            `;
        }

        const queryLower = query.toLowerCase();
        const matchedPhrases = mockCategorySuggestions.filter(item =>
            item.phrase.toLowerCase().includes(queryLower)
        );

        let suggestionsHTML = "";
        if (matchedPhrases.length > 0) {
            suggestionsHTML = `
                <div class="searchCategorySection">
                    <span class="searchCategorySecTitle">Sugerencias</span>
                    <ul class="searchCategoryListItems">
                        ${matchedPhrases.map(item => {
                const index = item.phrase.toLowerCase().indexOf(queryLower);
                let htmlPhrase = "";
                if (index !== -1) {
                    const prefix = item.phrase.substring(0, index);
                    const match = item.phrase.substring(index, index + query.length);
                    const suffix = item.phrase.substring(index + query.length);
                    htmlPhrase = `${prefix}${match}<strong>${suffix}</strong>`;
                } else {
                    htmlPhrase = `<strong>${item.phrase}</strong>`;
                }
                return `
                                <li>
                                    <span class="searchSuggestPhrase">${htmlPhrase}</span>
                                    ${item.categories.map(cat => `
                                        <div class="searchSuggestCatLink">en <a href="categoria.html?cat=${encodeURIComponent(cat)}">${cat}</a></div>
                                    `).join('')}
                                </li>
                            `;
            }).join('')}
                    </ul>
                </div>
            `;
        }

        const brandCounts = {};
        filteredProducts.forEach(prod => {
            const brand = prod.brand;
            if (brand) {
                const bUpper = brand.toUpperCase();
                brandCounts[bUpper] = (brandCounts[bUpper] || 0) + 1;
            }
        });

        let brandsHTML = "";
        const brands = Object.keys(brandCounts);
        if (brands.length > 0) {
            brandsHTML = `
                <div class="searchCategorySection">
                    <span class="searchCategorySecTitle">Marcas</span>
                    <ul class="searchCategoryListItems">
                        ${brands.map(brand => `
                            <li class="searchBrandItem">${brand} (${brandCounts[brand]})</li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }

        return `
            ${suggestionsHTML}
            ${brandsHTML}
            <div class="searchCategorySection">
                <a class="searchSuggestFooterLink" href="search.html?q=${encodeURIComponent(query)}">Ver todo en "${query}"</a>
            </div>
        `;
    }

    function createDropdownHTML(query, results) {
        if (!query.trim()) {
            return `
                <div class="searchSuggestDropdown">
                    <div class="searchSuggestHeader">
                        <span>Búsquedas frecuentes</span>
                    </div>
                    <div class="searchSuggestListContainer"> 
                        <div class="searchCategoryList">
                            ${renderCategoryListHTML(query, results)}
                        </div>
                        <ul class="searchSuggestList">
                            ${results.map(item => `
                                <li>
                                    <a class="searchSuggestItem" href="${item.href}">
                                        <div class="searchSuggestThumb">
                                            <img src="${item.imageUrl}" alt="${item.name}" />
                                        </div>
                                        <div class="searchSuggestText">
                                            <span class="searchSuggestName">${item.name}</span>
                                            <span class="searchSuggestBrand">${item.brand}</span>
                                        </div>
                                        <div class="searchSuggestPricing">
                                            <span class="searchSuggestOldPrice">$${item.listPrice.toLocaleString('es-CL')}</span>
                                            <span class="searchSuggestPrice">$${item.price.toLocaleString('es-CL')}</span>
                                            <span class="searchSuggestDiscount">-${item.discount}%</span>
                                        </div>
                                    </a>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>
            `;
        }

        const filtered = results.filter(item =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.brand.toLowerCase().includes(query.toLowerCase())
        );

        if (filtered.length === 0) {
            return `
                <div class="searchSuggestDropdown">
                    <p class="searchSuggestEmpty">No encontramos sugerencias para "${query}".</p>
                </div>
            `;
        }

        return `
            <div class="searchSuggestDropdown">
                <div class="searchSuggestHeader">
                    <span>Resultados para "${query}"</span>
                </div>
                <div class="searchSuggestListContainer"> 

                    <div class="searchCategoryList">
                        ${renderCategoryListHTML(query, filtered)}
                    </div>
                    
                     <ul class="searchSuggestList">
                        ${filtered.map(item => `
                            <li>
                                <a class="searchSuggestItem" href="${item.href}">
                                    <div class="searchSuggestThumb">
                                        <img src="${item.imageUrl}" alt="${item.name}" />
                                    </div>
                                    <div class="searchSuggestText">
                                        <span class="searchSuggestName">${item.name}</span>
                                        <span class="searchSuggestBrand">${item.brand}</span>
                                    </div>
                                    <div class="searchSuggestPricing">
                                        <span class="searchSuggestOldPrice">$${item.listPrice.toLocaleString('es-CL')}</span>
                                        <span class="searchSuggestPrice">$${item.price.toLocaleString('es-CL')}</span>
                                        <span class="searchSuggestDiscount">-${item.discount}%</span>
                                    </div>
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                    
                </div>
               
                <a class="searchSuggestFooter" href="search.html?q=${encodeURIComponent(query)}">Ver todos los resultados</a>
            </div>
        `;
    }

    function removeDropdowns() {
        const dropdowns = document.querySelectorAll('.searchSuggestDropdown');
        dropdowns.forEach(d => d.remove());
    }

    searchInputs.forEach(input => {
        const navSearchBox = input.closest('.navSearch');
        if (!navSearchBox) return;

        function updateDropdown() {
            removeDropdowns();
            const dropdownHTML = createDropdownHTML(input.value, mockSuggestions);
            navSearchBox.insertAdjacentHTML('beforeend', dropdownHTML);
        }

        input.addEventListener('focus', () => {
            updateDropdown();
        });

        input.addEventListener('input', () => {
            updateDropdown();
        });
    });

    // Cerrar al hacer clic fuera del buscador
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.navSearch')) {
            removeDropdowns();
        }
    });

    // Cerrar al presionar Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            removeDropdowns();
        }
    });

    if (!disablePhysics) {
        // ----------------------------------------------------------------------
        // SOPORTE DE NAVEGACIÓN POR TECLADO Y ACCESIBILIDAD (A11Y)
        // ----------------------------------------------------------------------
        window.addEventListener('keydown', (e) => {
            if (isPhysicsSuspended) return;

            // Evitar desplazamientos si el usuario está escribiendo en campos de texto o buscador
            const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

            const windowHeight = window.innerHeight - navOffset;
            let scrollAmount = 0;
            let handled = false;

            switch (e.key) {
                case 'ArrowDown':
                    scrollAmount = 120;
                    velocityY = 0.4;
                    handled = true;
                    break;
                case 'ArrowUp':
                    scrollAmount = -120;
                    velocityY = -0.4;
                    handled = true;
                    break;
                case ' ': // Espacio
                    e.preventDefault(); // Evitar el comportamiento por defecto de barra de espacio
                    scrollAmount = e.shiftKey ? -(windowHeight * 0.8) : (windowHeight * 0.8);
                    velocityY = e.shiftKey ? -1.0 : 1.0;
                    handled = true;
                    break;
                case 'PageDown':
                    scrollAmount = windowHeight;
                    velocityY = 1.2;
                    handled = true;
                    break;
                case 'PageUp':
                    scrollAmount = -windowHeight;
                    velocityY = -1.2;
                    handled = true;
                    break;
                case 'Home':
                    targetY = 0;
                    activeSpringTarget = 0;
                    velocityY = 0;
                    handled = true;
                    break;
                case 'End':
                    targetY = maxScroll;
                    activeSpringTarget = maxScroll;
                    velocityY = 0;
                    handled = true;
                    break;
            }

            if (handled) {
                if (scrollAmount !== 0) {
                    targetY = Math.max(0, Math.min(targetY + scrollAmount, maxScroll));
                    if (!disableSnap) {
                        activeSpringTarget = null;
                    } else {
                        activeSpringTarget = targetY;
                    }
                }
                startPhysicsLoop();
            }
        });

        // Alinear vista cuando elementos internos reciben el foco (Tabulación / focusin)
        root.addEventListener('focusin', (e) => {
            if (isPhysicsSuspended) return;
            const focusedEl = e.target;
            if (!focusedEl || focusedEl === root || focusedEl === track) return;

            let offsetTop = 0;
            let parent = focusedEl;
            while (parent && parent !== track) {
                offsetTop += parent.offsetTop || 0;
                parent = parent.offsetParent;
            }

            const windowHeight = window.innerHeight - navOffset;
            const buffer = 50; // Margen de seguridad

            if (offsetTop < targetY + buffer || offsetTop > targetY + windowHeight - buffer) {
                const newY = Math.max(0, Math.min(offsetTop - windowHeight / 2, maxScroll));
                targetY = newY;
                activeSpringTarget = newY;
                startPhysicsLoop();
            }
        });

        // ----------------------------------------------------------------------
        // SUSPENSIÓN DE FÍSICAS (EVENTOS PERSONALIZADOS PARA INTEGRACIÓN EXTERNA)
        // ----------------------------------------------------------------------
        window.addEventListener('suspendPhysics', () => {
            isPhysicsSuspended = true;
            velocityY = 0;
        });

        window.addEventListener('resumePhysics', () => {
            isPhysicsSuspended = false;
            startPhysicsLoop();
        });

        // ----------------------------------------------------------------------
        // OBSERVADOR DE MUTACIONES PARA AJUSTE DINÁMICO DE CONTENIDO (MUTATION OBSERVER)
        // ----------------------------------------------------------------------
        let mutationTimeout = null;
        const contentObserver = new MutationObserver(() => {
            clearTimeout(mutationTimeout);
            mutationTimeout = setTimeout(() => {
                calculateMetrics();
            }, 150);
        });

        if (track) {
            contentObserver.observe(track, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['style', 'class']
            });
        }

        startPhysicsLoop();
    }
});
