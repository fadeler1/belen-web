// @ts-nocheck
import { getAuthService } from '@/lib/auth';
import { initLoginController } from '@/lib/auth/controllers/loginController';
import { DEMO_PRODUCT_PATH } from '@/lib/catalog';
// ==========================================================================
// CONFIGURACIÓN AVANZADA DEL MOTOR FÍSICO (Spring Physics & Dinámica Senior)
// ==========================================================================
const engineConfig = {
    maxVelocity: 4,
    flightFriction: 0.86,
    dragFriction: 0.35,
    renderSmoothing: 0.12,
    mouseWheelTimeout: 80,
    swipeSoftThreshold: 0.15,
    swipeVelocityThreshold: 0.6,
    springStiffness: 0.0002,
    freeScrollTolerance: 100
};

// ==========================================================================
// MOTOR FÍSICO HÍBRIDO CON SPRING PHYSICS
// ==========================================================================
let physicsReady = false;
let uiReady = false;
let rootAbort = null;
let heroAbort = null;
let heroAutoplayTimer = null;
let rafId = 0;

const ctx = {
    root: null,
    track: null,
    currentY: 0,
    targetY: 0,
    velocityY: 0,
    isDragging: false,
    activeSpringTarget: null,
    startY: 0,
    startX: 0,
    lastY: 0,
    lastTimestamp: 0,
    dragStartY: 0,
    maxScroll: 0,
    navOffset: 0,
    gravityWells: [],
    isMouseDragging: false,
    isWheeling: false,
    wheelTimeout: null,
    isCoasting: false,
};

function resetScrollState() {
    ctx.currentY = 0;
    ctx.targetY = 0;
    ctx.velocityY = 0;
    ctx.isDragging = false;
    ctx.activeSpringTarget = null;
    ctx.isMouseDragging = false;
    ctx.isWheeling = false;
    ctx.isCoasting = false;
    if (ctx.wheelTimeout) {
        clearTimeout(ctx.wheelTimeout);
        ctx.wheelTimeout = null;
    }
    if (ctx.track) {
        ctx.track.style.transform = 'translateY(0px)';
    }
    if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
    }
}

function destroyHeroSlider() {
    if (heroAbort) {
        heroAbort.abort();
        heroAbort = null;
    }
    if (heroAutoplayTimer) {
        clearInterval(heroAutoplayTimer);
        heroAutoplayTimer = null;
    }
}

export function destroyMotor() {
    // Soft reset del scroll: no abortar listeners del root aquí.
    // En SPA el cleanup de React puede correr cuando el nuevo #physicsRoot
    // ya está en el DOM; abortar mataría el scroll de la página nueva.
    // El hero sí se destruye: sus intervalos no deben sobrevivir al unmount.
    destroyHeroSlider();
    resetScrollState();
}

export function initMotor() {
    const nextRoot = document.getElementById('physicsRoot');
    const nextTrack = document.getElementById('physicsTrack');
    if (!nextRoot || !nextTrack) return;

    ctx.root = nextRoot;
    ctx.track = nextTrack;
    resetScrollState();
    bindRootListeners();
    ensurePhysicsLoop();
    ensureUiListeners();
    calculateMetrics();
    // Recalcular tras layout (imágenes / contenido async)
    requestAnimationFrame(() => {
        calculateMetrics();
        requestAnimationFrame(calculateMetrics);
    });
    initHeroSlider();
}

function bindRootListeners() {
    if (rootAbort) rootAbort.abort();
    rootAbort = new AbortController();
    const { signal } = rootAbort;
    const root = ctx.root;

    root.addEventListener('touchstart', (e) => {
        ctx.isDragging = true;
        ctx.isCoasting = false;
        ctx.activeSpringTarget = null;
        ctx.startY = e.touches[0].clientY;
        ctx.startX = e.touches[0].clientX;
        ctx.lastY = ctx.startY;
        ctx.lastTimestamp = performance.now();
        ctx.velocityY = 0;
        ctx.dragStartY = ctx.currentY;
    }, { passive: true, signal });

    root.addEventListener('touchmove', (e) => {
        if (!ctx.isDragging) return;
        const currentTouchX = e.touches[0].clientX;
        const currentTouchY = e.touches[0].clientY;
        const deltaX = currentTouchX - ctx.startX;
        const deltaY = currentTouchY - ctx.lastY;
        const totalDeltaY = currentTouchY - ctx.startY;
        if (Math.abs(deltaX) > Math.abs(totalDeltaY) && Math.abs(deltaX) > 10) {
            ctx.isDragging = false;
            return;
        }
        e.preventDefault();
        const currentTimestamp = performance.now();
        const deltaTime = currentTimestamp - ctx.lastTimestamp;
        ctx.targetY -= deltaY;
        if (ctx.targetY < 0) ctx.targetY = ctx.targetY * 0.5;
        if (ctx.targetY > ctx.maxScroll) ctx.targetY = ctx.maxScroll + ((ctx.targetY - ctx.maxScroll) * 0.5);
        if (deltaTime > 0) {
            ctx.velocityY = -deltaY / deltaTime;
            if (ctx.velocityY > engineConfig.maxVelocity) ctx.velocityY = engineConfig.maxVelocity;
            if (ctx.velocityY < -engineConfig.maxVelocity) ctx.velocityY = -engineConfig.maxVelocity;
        }
        ctx.lastY = currentTouchY;
        ctx.lastTimestamp = currentTimestamp;
    }, { passive: false, signal });

    root.addEventListener('touchend', () => {
        if (ctx.isDragging) handleDragEnd();
    }, { signal });

    root.addEventListener('mousedown', (e) => {
        ctx.isMouseDragging = true;
        ctx.isDragging = true;
        ctx.isCoasting = false;
        ctx.activeSpringTarget = null;
        ctx.startY = e.clientY;
        ctx.lastY = ctx.startY;
        ctx.lastTimestamp = performance.now();
        ctx.velocityY = 0;
        ctx.dragStartY = ctx.currentY;
    }, { signal });

    root.addEventListener('wheel', (e) => {
        e.preventDefault();
        ctx.activeSpringTarget = null;
        ctx.isCoasting = false;
        ctx.isWheeling = true;
        ctx.targetY += e.deltaY;
        if (ctx.targetY < 0) ctx.targetY = 0;
        if (ctx.targetY > ctx.maxScroll) ctx.targetY = ctx.maxScroll;
        clearTimeout(ctx.wheelTimeout);
        ctx.wheelTimeout = setTimeout(() => {
            ctx.isWheeling = false;
        }, engineConfig.mouseWheelTimeout);
    }, { passive: false, signal });
}

function ensurePhysicsLoop() {
    if (physicsReady) {
        calculateMetrics();
        return;
    }
    physicsReady = true;

    window.addEventListener('resize', calculateMetrics);
    window.addEventListener('load', calculateMetrics);
    window.addEventListener('scrollPhysicsTo', (e) => {
        if (e.detail && typeof e.detail.y === 'number') {
            ctx.targetY = Math.max(0, Math.min(e.detail.y, ctx.maxScroll));
            ctx.activeSpringTarget = ctx.targetY;
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (!ctx.isMouseDragging) return;
        e.preventDefault();
        const currentMouseY = e.clientY;
        const currentTimestamp = performance.now();
        const deltaY = currentMouseY - ctx.lastY;
        const deltaTime = currentTimestamp - ctx.lastTimestamp;
        ctx.targetY -= deltaY;
        if (ctx.targetY < 0) ctx.targetY = ctx.targetY * 0.5;
        if (ctx.targetY > ctx.maxScroll) ctx.targetY = ctx.maxScroll + ((ctx.targetY - ctx.maxScroll) * 0.5);
        if (deltaTime > 0) {
            ctx.velocityY = -deltaY / deltaTime;
            if (ctx.velocityY > engineConfig.maxVelocity) ctx.velocityY = engineConfig.maxVelocity;
            if (ctx.velocityY < -engineConfig.maxVelocity) ctx.velocityY = -engineConfig.maxVelocity;
        }
        ctx.lastY = currentMouseY;
        ctx.lastTimestamp = currentTimestamp;
    });

    window.addEventListener('mouseup', () => {
        if (ctx.isMouseDragging) handleDragEnd();
    });

    rafId = requestAnimationFrame(physicsLoop);
}

function ensureUiListeners() {
    if (uiReady) return;
    uiReady = true;

    document.addEventListener('click', (e) => {
        const btnMas = e.target.closest('.btn-mas');
        const btnMenos = e.target.closest('.btn-menos');
        // Qty del carrito API se gestiona en React (ShopCartDrawer / CheckoutCartProducts)
        if ((btnMas || btnMenos)?.closest('.shopCart, [data-cart-managed="true"]')) {
            return;
        }
        if (btnMas) {
            const container = btnMas.closest('[class*="control"], .cantcontrolShopcart, .cantcontrolProduct, .cantidad-control');
            if (container) {
                const input = container.querySelector('input[type="number"], input');
                if (input) input.value = parseInt(input.value || 0) + 1;
            }
        }
        if (btnMenos) {
            const container = btnMenos.closest('[class*="control"], .cantcontrolShopcart, .cantcontrolProduct, .cantidad-control');
            if (container) {
                const input = container.querySelector('input[type="number"], input');
                if (input) {
                    const min = parseInt(input.getAttribute('min') || 0);
                    const currentVal = parseInt(input.value || 0);
                    if (currentVal > min) input.value = currentVal - 1;
                }
            }
        }
    });

    document.addEventListener('click', (e) => {
        const card = e.target.closest('.cardproductMaster');
        if (!card) return;
        if (e.target.closest('button, input, .productButtom')) return;
        if (e.target.closest('a[href]')) return;
        e.preventDefault();
        window.location.assign(DEMO_PRODUCT_PATH);
    });

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('.cartBottom, .btn-open-cart, [data-open-cart]');
        if (trigger) {
            e.preventDefault();
            openCart();
        }
    });

    document.addEventListener('click', (e) => {
        if (e.target.closest('.shopcartCheckout')) {
            e.preventDefault();
            closeCart();
            window.location.href = '/checkout';
        }
    });

    document.addEventListener('click', (e) => {
        if (e.target.closest('.shopcartClose')) {
            closeCart();
            return;
        }
        const shopCart = document.querySelector('.shopCart');
        if (shopCart && e.target === shopCart) closeCart();
    });

    document.addEventListener('keydown', (e) => {
        const shopCart = document.querySelector('.shopCart');
        if (e.key === 'Escape' && shopCart && shopCart.classList.contains('active')) {
            closeCart();
        }
    });

    initLoginController({ authService: getAuthService() });
}

function openCart() {
    const shopCart = document.querySelector('.shopCart');
    if (shopCart) {
        shopCart.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeCart() {
    const shopCart = document.querySelector('.shopCart');
    if (shopCart) {
        shopCart.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function calculateMetrics() {
    if (!ctx.track) return;
    const navBar = document.querySelector('.navBar');
    ctx.navOffset = navBar ? navBar.offsetHeight : 0;
    ctx.maxScroll = Math.max(0, ctx.track.offsetHeight - window.innerHeight);

    const modules = Array.from(document.querySelectorAll('.snapModule'));
    const windowHeight = window.innerHeight - ctx.navOffset;
    const logicalModules = [];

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

    const newWells = [];
    logicalModules.forEach(mod => {
        const yStart = mod.offsetTop - ctx.navOffset;
        const h = mod.offsetHeight;
        const yEnd = yStart + h - windowHeight;
        if (mod.isLong) {
            newWells.push(Math.max(0, Math.min(yStart, ctx.maxScroll)));
            newWells.push(Math.max(0, Math.min(yEnd, ctx.maxScroll)));
        } else {
            newWells.push(Math.max(0, Math.min(yStart, ctx.maxScroll)));
        }
    });
    newWells.push(ctx.maxScroll);
    newWells.sort((a, b) => a - b);
    ctx.gravityWells = newWells.filter((well, idx, arr) => idx === 0 || Math.abs(well - arr[idx - 1]) > 2);
}

function isInFreeScrollZone(y) {
    const windowHeight = window.innerHeight - ctx.navOffset;
    const modules = Array.from(document.querySelectorAll('.snapModule'));
    const logicalModules = [];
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
            const yStart = mod.offsetTop - ctx.navOffset;
            const h = mod.offsetHeight;
            const yEnd = yStart + h - windowHeight;
            const margin = Math.min(60, (yEnd - yStart) * 0.1);
            const freeScrollStart = yStart + margin;
            const freeScrollEnd = yEnd - margin;
            if (y >= freeScrollStart && y <= freeScrollEnd) return true;
        }
    }
    return false;
}

function getClosestWell(y) {
    if (ctx.gravityWells.length === 0) return y;
    let closest = ctx.gravityWells[0];
    let minDist = Math.abs(y - closest);
    for (let i = 1; i < ctx.gravityWells.length; i++) {
        const dist = Math.abs(y - ctx.gravityWells[i]);
        if (dist < minDist) {
            minDist = dist;
            closest = ctx.gravityWells[i];
        }
    }
    return closest;
}

function handleDragEnd() {
    ctx.isDragging = false;
    ctx.isMouseDragging = false;
    const speed = Math.abs(ctx.velocityY);
    const inFreeScroll = isInFreeScrollZone(ctx.targetY);

    if (speed > engineConfig.swipeVelocityThreshold) {
        ctx.activeSpringTarget = null;
        ctx.isCoasting = true;
    } else if (speed > engineConfig.swipeSoftThreshold) {
        if (inFreeScroll) {
            ctx.activeSpringTarget = null;
            ctx.isCoasting = true;
        } else {
            let targetWell = null;
            if (ctx.velocityY > 0) {
                targetWell = ctx.gravityWells.find(w => w > ctx.dragStartY + 10);
            } else {
                for (let i = ctx.gravityWells.length - 1; i >= 0; i--) {
                    if (ctx.gravityWells[i] < ctx.dragStartY - 10) {
                        targetWell = ctx.gravityWells[i];
                        break;
                    }
                }
            }
            if (targetWell !== null && targetWell !== undefined) {
                ctx.activeSpringTarget = Math.max(0, Math.min(targetWell, ctx.maxScroll));
            } else {
                ctx.activeSpringTarget = getClosestWell(ctx.targetY);
            }
        }
    } else {
        if (inFreeScroll) ctx.activeSpringTarget = null;
        else ctx.activeSpringTarget = getClosestWell(ctx.targetY);
    }
}

function physicsLoop() {
    if (!ctx.track || !ctx.track.isConnected) {
        rafId = requestAnimationFrame(physicsLoop);
        return;
    }

    if (ctx.isDragging) {
        ctx.currentY += (ctx.targetY - ctx.currentY) * engineConfig.dragFriction;
    } else {
        ctx.targetY += ctx.velocityY * 16;
        ctx.velocityY *= engineConfig.flightFriction;
        if (ctx.targetY < 0) {
            ctx.targetY = 0;
            ctx.velocityY = 0;
            ctx.activeSpringTarget = null;
        }
        if (ctx.targetY > ctx.maxScroll) {
            ctx.targetY = ctx.maxScroll;
            ctx.velocityY = 0;
            ctx.activeSpringTarget = null;
        }
        const speed = Math.abs(ctx.velocityY);
        const inFreeScroll = isInFreeScrollZone(ctx.targetY);
        let springTarget = null;
        if (ctx.activeSpringTarget !== null) springTarget = ctx.activeSpringTarget;
        else if (!inFreeScroll && !ctx.isWheeling && speed < 0.8) springTarget = getClosestWell(ctx.targetY);
        if (springTarget !== null) {
            const springForce = (springTarget - ctx.targetY) * engineConfig.springStiffness;
            ctx.velocityY += springForce;
            if (Math.abs(ctx.targetY - springTarget) < 0.5 && speed < 0.01) {
                ctx.targetY = springTarget;
                ctx.velocityY = 0;
                ctx.activeSpringTarget = null;
            }
        }
        ctx.currentY += (ctx.targetY - ctx.currentY) * engineConfig.renderSmoothing;
    }

    ctx.track.style.transform = `translateY(${-ctx.currentY}px)`;
    rafId = requestAnimationFrame(physicsLoop);
}

function initHeroSlider() {
    destroyHeroSlider();

    const heroSliderConfig = { autoplayTime: 6000, swipeThreshold: 50 };
    const heroContainer = document.querySelector('.modHero');
    if (!heroContainer || !heroContainer.isConnected) return;

    const getCards = () => Array.from(heroContainer.querySelectorAll('.modHeroCard'));
    const getPreviews = () => Array.from(heroContainer.querySelectorAll('.heroPreview'));
    const getProgressBar = () => heroContainer.querySelector('.heroProgressBar');

    if (getCards().length === 0) return;

    heroAbort = new AbortController();
    const { signal } = heroAbort;

    let currentHeroIndex = 0;
    let isHeroSwiping = false;
    let heroStartX = 0;
    let heroStartY = 0;
    let heroCurrentX = 0;
    let heroIsHorizontal = null;

    function startHeroAutoplay() {
        clearInterval(heroAutoplayTimer);
        heroAutoplayTimer = setInterval(() => {
            if (!heroContainer.isConnected) {
                destroyHeroSlider();
                return;
            }
            updateHeroSlider(currentHeroIndex + 1);
        }, heroSliderConfig.autoplayTime);
    }

    function updateHeroSlider(newIndex) {
        if (!heroContainer.isConnected) {
            destroyHeroSlider();
            return;
        }

        const heroCards = getCards();
        const heroPreviews = getPreviews();
        const progressBar = getProgressBar();
        if (heroCards.length === 0) return;

        currentHeroIndex = newIndex;
        if (currentHeroIndex >= heroCards.length) currentHeroIndex = 0;
        if (currentHeroIndex < 0) currentHeroIndex = heroCards.length - 1;
        const nextIndex = (currentHeroIndex + 1) % heroCards.length;

        heroCards.forEach((card, idx) => {
            card.style.transform = '';
            card.style.transition = '';
            card.style.opacity = '';
            card.classList.remove('modHeroCard--active', 'modHeroCard--next');
            if (idx === currentHeroIndex) card.classList.add('modHeroCard--active');
            else if (idx === nextIndex) card.classList.add('modHeroCard--next');
        });

        heroPreviews.forEach((preview, idx) => {
            preview.classList.toggle('heroPreview--active', idx === currentHeroIndex);
        });

        if (progressBar) {
            progressBar.style.animation = 'none';
            progressBar.offsetHeight;
            progressBar.style.animation = `progressFill ${heroSliderConfig.autoplayTime}ms linear infinite`;
            progressBar.style.animationPlayState = 'running';
        }

        startHeroAutoplay();
    }

    // Delegación: sobrevive a re-renders internos del banner
    heroContainer.addEventListener('click', (e) => {
        const preview = e.target.closest('.heroPreview');
        if (!preview || !heroContainer.contains(preview)) return;
        const idx = getPreviews().indexOf(preview);
        if (idx >= 0) updateHeroSlider(idx);
    }, { signal });

    heroContainer.addEventListener('touchstart', (e) => {
        isHeroSwiping = true;
        heroStartX = e.touches[0].clientX;
        heroStartY = e.touches[0].clientY;
        heroCurrentX = heroStartX;
        heroIsHorizontal = null;
        clearInterval(heroAutoplayTimer);
        const progressBar = getProgressBar();
        if (progressBar) progressBar.style.animationPlayState = 'paused';
        const activeCard = getCards()[currentHeroIndex];
        if (activeCard) activeCard.style.transition = 'none';
    }, { passive: true, signal });

    heroContainer.addEventListener('touchmove', (e) => {
        if (!isHeroSwiping) return;
        heroCurrentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const deltaX = heroCurrentX - heroStartX;
        const deltaY = currentY - heroStartY;
        if (heroIsHorizontal === null && (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5)) {
            heroIsHorizontal = Math.abs(deltaX) > Math.abs(deltaY);
        }
        if (heroIsHorizontal) {
            e.preventDefault();
            e.stopPropagation();
            const activeCard = getCards()[currentHeroIndex];
            if (activeCard) {
                const rotation = deltaX * 0.05;
                const op = Math.max(0.3, 1 - Math.abs(deltaX) / window.innerWidth);
                activeCard.style.transform = `translateX(${deltaX}px) rotate(${rotation}deg)`;
                activeCard.style.opacity = op;
            }
        }
    }, { passive: false, signal });

    heroContainer.addEventListener('touchend', () => {
        if (!isHeroSwiping) return;
        isHeroSwiping = false;
        const deltaX = heroCurrentX - heroStartX;
        const activeCard = getCards()[currentHeroIndex];
        if (activeCard) {
            activeCard.style.transition = 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
            if (heroIsHorizontal && Math.abs(deltaX) > heroSliderConfig.swipeThreshold) {
                updateHeroSlider(deltaX < 0 ? currentHeroIndex + 1 : currentHeroIndex - 1);
            } else {
                activeCard.style.transform = '';
                activeCard.style.opacity = '';
                startHeroAutoplay();
                const progressBar = getProgressBar();
                if (progressBar) progressBar.style.animationPlayState = 'running';
            }
        }
    }, { signal });

    updateHeroSlider(0);
}
