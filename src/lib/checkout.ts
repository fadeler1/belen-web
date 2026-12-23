// @ts-nocheck
import { CHECKOUT_STORAGE_KEYS } from "./checkout/storageKeys";
import { getCartItemMeta, getCartService } from "./cart";
import {
  buildBuyOrder,
  createWebpayTransaction,
  parseClpAmount,
  PAYMENT_STORAGE_KEYS,
  PAYMENTS_ENABLED,
  redirectToWebpay,
} from "./payment";
import { saveOrderDraft, type OrderDraft } from "./orders";

interface CheckoutInitOptions {
  onSuccess?: () => void;
}

let checkoutInitialized = false;

export function initCheckout(options: CheckoutInitOptions = {}): void {
  if (checkoutInitialized) return;
  checkoutInitialized = true;

  const { onSuccess } = options;



    // ==========================================================================
    // 1. CONFIGURACIÓN INICIAL
    // ==========================================================================
    let activeCoupon = null;
    let shippingMethod = 'preferente';
    let maxConfirmedStep = 0; // Seguimiento secuencial para el wizard de checkout

    // Cargar nombre del usuario desde localStorage si existe (de la pantalla de login anterior)
    const savedGreetingName = localStorage.getItem('userName');
    if (savedGreetingName) {
        const cleanName = savedGreetingName.split(' ')[0];
        const greetEl = document.getElementById('navGreetName') || document.querySelector('.greetingName');
        if (greetEl) {
            greetEl.textContent = cleanName;
        }
    }

    // Guardar nombre por defecto si no existe
    if (!localStorage.getItem('userName')) {
        localStorage.setItem('userName', 'María Teresa');
    }

    // ==========================================================================
    // 2. MOTOR DE CÁLCULOS DINÁMICOS
    // ==========================================================================
    function formatCurrency(value) {
        return '$' + value.toLocaleString('es-CL');
    }

    function recalculateValues() {
        let subtotal = 0;
        let itemsCount = 0;

        // Calcular subtotal recorriendo los productos visibles en el DOM
        const productRows = document.querySelectorAll('.checkoutProductRow');
        productRows.forEach(row => {
            const prodId = row.dataset.prodId;
            const qtyEl = document.getElementById(`qty-${prodId}`);
            if (!qtyEl) return;
            const qtyVal = parseInt(qtyEl.textContent, 10) || 0;
            const price = parseFloat(row.dataset.unitPrice || '0') || 0;

            const prodSubtotal = price * qtyVal;
            const subtotalEl = document.getElementById(`subtotal-${prodId}`);
            if (subtotalEl) subtotalEl.textContent = formatCurrency(prodSubtotal);

            subtotal += prodSubtotal;
            itemsCount += qtyVal;
        });

        // Actualizar el resumen del paso de productos
        const summaryDetails3 = document.getElementById('summary-details-3');
        if (summaryDetails3) {
            summaryDetails3.textContent = `${itemsCount} medicamento${itemsCount !== 1 ? 's' : ''} (${formatCurrency(subtotal)})`;
        }

        // 2.1 Descuentos Fijos y Dinámicos
        let discountInauguration = 0;
        let discountCaja = 0;
        let discountCoupon = 0;

        // Inauguración (4%)
        const switchInauguration = document.getElementById('switch-inauguration');
        const hasInauguration = switchInauguration.checked;
        const statusInauguration = document.getElementById('status-inauguration');
        if (hasInauguration && subtotal > 0) {
            discountInauguration = Math.round(subtotal * 0.04);
            document.getElementById('row-discount-inauguration').classList.remove('hidden');
            document.getElementById('txt-saving-inauguration').textContent = `-${formatCurrency(discountInauguration)}`;
            document.getElementById('val-discount-inauguration').textContent = `-${formatCurrency(discountInauguration)}`;

            // Excel
            const excelRow = document.getElementById('excel-row-discount-inauguration');
            if (excelRow) excelRow.classList.remove('hidden');
            const excelVal = document.getElementById('excel-val-discount-inauguration');
            if (excelVal) excelVal.textContent = `-${formatCurrency(discountInauguration)}`;

            if (statusInauguration) {
                statusInauguration.textContent = "Descuento Aplicado";
                statusInauguration.className = "benefitStatusText active-status";
            }
        } else {
            document.getElementById('row-discount-inauguration').classList.add('hidden');
            document.getElementById('txt-saving-inauguration').textContent = '$0';

            // Excel
            const excelRow = document.getElementById('excel-row-discount-inauguration');
            if (excelRow) excelRow.classList.add('hidden');

            if (statusInauguration) {
                statusInauguration.textContent = "Descuento Desactivado";
                statusInauguration.className = "benefitStatusText";
            }
        }

        // Caja de Compensación (7%)
        const switchCaja = document.getElementById('switch-caja');
        const hasCaja = switchCaja.checked;
        const statusCaja = document.getElementById('status-caja');
        if (hasCaja && subtotal > 0) {
            discountCaja = Math.round(subtotal * 0.07);
            document.getElementById('row-discount-caja').classList.remove('hidden');
            document.getElementById('txt-saving-caja').textContent = `-${formatCurrency(discountCaja)}`;
            document.getElementById('val-discount-caja').textContent = `-${formatCurrency(discountCaja)}`;

            // Excel
            const excelRow = document.getElementById('excel-row-discount-caja');
            if (excelRow) excelRow.classList.remove('hidden');
            const excelVal = document.getElementById('excel-val-discount-caja');
            if (excelVal) excelVal.textContent = `-${formatCurrency(discountCaja)}`;

            if (statusCaja) {
                statusCaja.textContent = "Descuento Aplicado";
                statusCaja.className = "benefitStatusText active-status";
            }
        } else {
            document.getElementById('row-discount-caja').classList.add('hidden');
            document.getElementById('txt-saving-caja').textContent = '$0';

            // Excel
            const excelRow = document.getElementById('excel-row-discount-caja');
            if (excelRow) excelRow.classList.add('hidden');

            if (statusCaja) {
                statusCaja.textContent = "Descuento Desactivado";
                statusCaja.className = "benefitStatusText";
            }
        }

        // Cupón de descuento
        if (activeCoupon && subtotal > 0) {
            if (activeCoupon.type === 'percent') {
                discountCoupon = Math.round(subtotal * activeCoupon.value);
            } else if (activeCoupon.type === 'flat') {
                discountCoupon = activeCoupon.value;
            }
            // Evitar que el descuento supere el subtotal
            discountCoupon = Math.min(discountCoupon, subtotal - discountInauguration - discountCaja);

            document.getElementById('row-discount-coupon').classList.remove('hidden');
            document.getElementById('val-discount-coupon').textContent = `-${formatCurrency(discountCoupon)}`;

            // Excel
            const excelRow = document.getElementById('excel-row-discount-coupon');
            if (excelRow) excelRow.classList.remove('hidden');
            const excelVal = document.getElementById('excel-val-discount-coupon');
            if (excelVal) excelVal.textContent = `-${formatCurrency(discountCoupon)}`;
        } else {
            document.getElementById('row-discount-coupon').classList.add('hidden');

            // Excel
            const excelRow = document.getElementById('excel-row-discount-coupon');
            if (excelRow) excelRow.classList.add('hidden');
        }

        // 2.2 Costo de despacho
        let shippingCost = 0;
        if (shippingMethod === 'express' && subtotal > 0) {
            shippingCost = 2500;
            document.getElementById('summary-shipping').textContent = formatCurrency(shippingCost);
            document.getElementById('summary-shipping').className = '';

            // Excel
            const excelShipping = document.getElementById('excel-shipping');
            if (excelShipping) {
                excelShipping.textContent = formatCurrency(shippingCost);
                excelShipping.className = 'text-right';
            }
        } else {
            shippingCost = 0;
            document.getElementById('summary-shipping').textContent = '¡Gratis!';
            document.getElementById('summary-shipping').className = 'text-success font-bold';

            // Excel
            const excelShipping = document.getElementById('excel-shipping');
            if (excelShipping) {
                excelShipping.textContent = '¡Gratis!';
                excelShipping.className = 'text-right text-success font-bold';
            }
        }

        // 2.3 Totales
        const totalDiscounts = discountInauguration + discountCaja + discountCoupon;
        const finalTotal = Math.max(0, subtotal - totalDiscounts + shippingCost);

        // Actualizar textos de resumen
        document.getElementById('summary-subtotal').textContent = formatCurrency(subtotal);
        document.getElementById('summary-total').textContent = formatCurrency(finalTotal);
        document.getElementById('mobile-sticky-total').textContent = formatCurrency(finalTotal);

        // Excel totals
        const excelSubtotal = document.getElementById('excel-subtotal');
        if (excelSubtotal) excelSubtotal.textContent = formatCurrency(subtotal);
        const excelTotal = document.getElementById('excel-total');
        if (excelTotal) excelTotal.textContent = formatCurrency(finalTotal);

        // Actualizar los resúmenes del módulo de ahorro (Paso 1)
        const summaryDetails1 = document.getElementById('summary-details-1');
        if (summaryDetails1) {
            let activeSavingsCount = (hasInauguration ? 1 : 0) + (hasCaja ? 1 : 0) + (activeCoupon ? 1 : 0);
            if (activeSavingsCount > 0) {
                summaryDetails1.textContent = `${activeSavingsCount} dcto${activeSavingsCount !== 1 ? 's' : ''} activo${activeSavingsCount !== 1 ? 's' : ''} (Ahorras ${formatCurrency(totalDiscounts)})`;
            } else {
                summaryDetails1.textContent = "Ningún descuento aplicado";
            }
        }

        // Actualizar métodos de pago condicionales
        updatePaymentMethods();

        // Validar estado de los pasos y habilitar pago
        validateAllSteps();
    }

    // Cambiar la visualización de los métodos de pago según el método de despacho elegido
    function updatePaymentMethods() {
        const payWebpay = document.getElementById('pay-webpay');
        const payMercadoPago = document.getElementById('pay-mercadopago');
        const payTienda = document.getElementById('pay-tienda');
        const paymentInstructions = document.getElementById('paymentInstructions');

        if (shippingMethod === 'preferente') {
            // Retiro en tienda: solo se puede pagar en tienda
            if (payWebpay) payWebpay.classList.add('hidden');
            if (payMercadoPago) payMercadoPago.classList.add('hidden');
            if (payTienda) {
                payTienda.classList.remove('hidden');
                // Auto-seleccionar pago en tienda si no hay método activo válido
                if (!payTienda.classList.contains('active')) {
                    document.querySelectorAll('.paymentCard').forEach(c => {
                        c.classList.remove('active');
                        const indicator = c.querySelector('.paymentSelectionIndicator');
                        if (indicator) indicator.innerHTML = '<i class="bi bi-circle"></i>';
                    });
                    payTienda.classList.add('active');
                    const indicator = payTienda.querySelector('.paymentSelectionIndicator');
                    if (indicator) indicator.innerHTML = '<i class="bi bi-check-circle-fill"></i>';
                }
            }
            if (paymentInstructions) {
                paymentInstructions.textContent = "Para Retiros en tienda, el pago se realiza directamente al momento del retiro:";
            }
        } else {
            // Envío a domicilio: Webpay y Mercado Pago disponibles, Pago en tienda oculto
            if (payTienda) payTienda.classList.add('hidden');
            if (payWebpay) payWebpay.classList.remove('hidden');
            if (payMercadoPago) payMercadoPago.classList.remove('hidden');

            // Si estaba activo pago en tienda, desmarcar todo para que el usuario elija
            if (payTienda && payTienda.classList.contains('active')) {
                payTienda.classList.remove('active');
                document.querySelectorAll('.paymentCard').forEach(c => {
                    c.classList.remove('active');
                    const indicator = c.querySelector('.paymentSelectionIndicator');
                    if (indicator) indicator.innerHTML = '<i class="bi bi-circle"></i>';
                });
            }
            if (paymentInstructions) {
                paymentInstructions.textContent = "Selecciona el método de pago seguro:";
            }
        }
    }

    // Listeners para los switches de beneficios
    document.getElementById('switch-inauguration')?.addEventListener('change', recalculateValues);
    document.getElementById('switch-caja')?.addEventListener('change', recalculateValues);

    // ==========================================================================
    // 3. GESTIÓN DEL FLUJO DE PASOS (ACORDEÓN Y NAVEGACIÓN)
    // ==========================================================================
    const stepsCount = 5;

    // Función para validar individualmente cada paso
    function isStepValid(step) {
        // Sin pago online el paso 5 es solo informativo
        if (step === 5 && !PAYMENTS_ENABLED) {
            return maxConfirmedStep >= 4;
        }

        // Si el paso es posterior al límite confirmado, no es válido todavía
        if (step > maxConfirmedStep) {
            return false;
        }

        if (step === 1) {
            // El paso de beneficios siempre es válido (es una preferencia)
            return true;
        }
        if (step === 2) {
            if (shippingMethod === 'express') {
                const activeAddress = document.querySelector('#addressSection .addressCard.active');
                return activeAddress !== null;
            } else if (shippingMethod === 'preferente') {
                const activeStore = document.querySelector('#storePickupSection .addressCard.active');
                return activeStore !== null;
            }
            return false;
        }
        if (step === 3) {
            // Válido si hay productos en el carro
            return document.querySelectorAll('.checkoutProductRow').length > 0;
        }
        if (step === 4) {
            // El resumen siempre es válido
            return true;
        }
        if (step === 5) {
            // Válido si hay un método de pago seleccionado y activo
            const activePaymentCard = document.querySelector('.paymentCard.active:not(.hidden)');
            return activePaymentCard !== null;
        }
        return false;
    }

    // Valida todos los pasos, actualiza el ticket y habilita/deshabilita el botón de pago
    function validateAllSteps() {
        let allValid = true;

        for (let i = 1; i <= stepsCount; i++) {
            const isValid = isStepValid(i);

            // Actualizar la interfaz de cada tarjeta
            const card = document.getElementById(`card-step-${i}`);
            const ticketItem = document.getElementById(`ticket-step-${i}`);
            const badge = card ? card.querySelector('.cardStepBadge') : null;

            if (isValid) {
                if (card) card.classList.add('valid');
                if (badge) badge.innerHTML = i;

                // Actualizar Ticket de Estado
                if (ticketItem) {
                    ticketItem.classList.add('done');
                    ticketItem.classList.remove('active');
                    ticketItem.querySelector('.ticketStatusIcon').innerHTML = '<i class="bi bi-check-square-fill okBox"></i>';
                    ticketItem.querySelector('.ticketActionLink').textContent = 'Modificar';
                    ticketItem.querySelector('.ticketActionLink').className = 'ticketActionLink edit';
                }
            } else {
                if (card) card.classList.remove('valid');
                if (badge) badge.innerHTML = i;
                allValid = false;

                // Si la tarjeta está activa, marcar como en curso; si no, pendiente
                if (ticketItem) {
                    ticketItem.classList.remove('done');
                    if (card && card.classList.contains('active')) {
                        ticketItem.classList.add('active');
                        ticketItem.querySelector('.ticketStatusIcon').innerHTML = '<i class="bi bi-arrow-left-square-fill"></i>';
                        ticketItem.querySelector('.ticketActionLink').textContent = 'En Curso';
                        ticketItem.querySelector('.ticketActionLink').className = 'ticketActionLink active';
                    } else {
                        ticketItem.classList.remove('active');
                        ticketItem.querySelector('.ticketStatusIcon').innerHTML = '<i class="bi bi-dash-square-fill emptyBox"></i>';
                        ticketItem.querySelector('.ticketActionLink').textContent = 'Pendiente';
                        ticketItem.querySelector('.ticketActionLink').className = 'ticketActionLink error';
                    }
                }
            }
        }

        // Determinar paso activo actual
        const activeCard = document.querySelector('.checkoutCard.active');
        const activeStepNum = activeCard ? parseInt(activeCard.dataset.step, 10) : 1;

        // Actualizar barra fija inferior para móvil (Double State)
        const stickyChecklist = document.getElementById('mobile-sticky-checklist');
        const stickyPayment = document.getElementById('mobile-sticky-payment');
        const mobileStickyBar = document.querySelector('.mobileStickyBar');

        if (mobileStickyBar) {
            // Mostrar botón de pago SOLO si estamos en el paso 5 (Pago) Y todos los pasos anteriores son válidos
            const showPayButton = (activeStepNum === 5 && allValid);

            if (showPayButton) {
                mobileStickyBar.classList.add('paymentReady');
                if (stickyChecklist) stickyChecklist.classList.add('hidden');
                if (stickyPayment) stickyPayment.classList.remove('hidden');
            } else {
                mobileStickyBar.classList.remove('paymentReady');
                if (stickyChecklist) stickyChecklist.classList.remove('hidden');
                if (stickyPayment) stickyPayment.classList.add('hidden');

                // Actualizar círculos del progreso móvil inferior
                for (let i = 1; i <= stepsCount; i++) {
                    const dot = document.getElementById(`stick-dot-${i}`);
                    if (dot) {
                        dot.className = "checklistDot";
                        if (i === activeStepNum) {
                            dot.classList.add('active');
                        }
                        if (isStepValid(i)) {
                            dot.classList.add('done');
                            dot.innerHTML = '<i class="bi bi-check-lg"></i>';
                        } else {
                            dot.innerHTML = i;
                        }
                    }
                }
            }
        }

        // Actualizar botón de confirmación de compra
        const submitBtn = document.getElementById('btnSubmitCheckout');
        const selectedMethodEl = document.querySelector('.paymentCard.active:not(.hidden)');
        let methodText = 'Pago';
        if (selectedMethodEl) {
            const method = selectedMethodEl.dataset.method;
            if (method === 'webpay') methodText = 'Webpay Plus';
            else if (method === 'mercadopago') methodText = 'Mercado Pago';
            else if (method === 'tienda') methodText = 'Pago en Tienda';
        }

        if (!PAYMENTS_ENABLED) {
            submitBtn.classList.add('disabled');
            submitBtn.innerHTML = allValid
                ? `<i class="bi bi-hourglass-split"></i> <span>Pago online disponible muy pronto</span>`
                : `<i class="bi bi-credit-card-2-back-fill"></i> <span>Ingresa los datos requeridos</span>`;
        } else if (allValid) {
            submitBtn.classList.remove('disabled');
            submitBtn.innerHTML = `<i class="bi bi-shield-fill-check"></i> <span>Pago Seguro con ${methodText}</span>`;
        } else {
            submitBtn.classList.add('disabled');
            submitBtn.innerHTML = `<i class="bi bi-credit-card-2-back-fill"></i> <span>Ingresa los datos requeridos</span>`;
        }
    }

    // Cambia el paso activo del acordeón
    function setActiveStep(stepNumber, preventScroll = false) {
        // Al seleccionar un paso activo, establecemos el progreso alcanzado
        maxConfirmedStep = Math.max(maxConfirmedStep, stepNumber - 1);

        // Si estamos entrando al Paso 5 y es retiro en tienda, se auto-confirma ya que el único método de pago ya está seleccionado por defecto
        if (stepNumber === 5 && shippingMethod === 'preferente') {
            maxConfirmedStep = Math.max(maxConfirmedStep, 5);
        }

        // Guardar el estado de resúmenes de los pasos antes de cambiar
        updateStepSummaries();

        // Desactivar todas las tarjetas y activar la correspondiente
        document.querySelectorAll('.checkoutCard').forEach(card => {
            card.classList.remove('active');
        });

        const targetCard = document.getElementById(`card-step-${stepNumber}`);
        if (targetCard) {
            targetCard.classList.add('active');

            // Scroll suave usando el motor físico (tanto móvil como desktop si es necesario enfocar)
            if (!preventScroll) {
                setTimeout(() => {
                    const navBar = document.querySelector('.navBar');
                    const navOffset = navBar ? navBar.offsetHeight : 80;
                    const cardTop = targetCard.offsetTop - navOffset;
                    window.dispatchEvent(new CustomEvent('scrollPhysicsTo', { detail: { y: cardTop } }));
                }, 150);
            }
        }

        recalculateValues();

        // Indicar al motor físico que recalcule la altura del track
        window.dispatchEvent(new Event('resize'));
    }

    // Actualiza los textos descriptivos en las franjas verdes cuando las tarjetas se colapsan
    function updateStepSummaries() {
        // Paso 1: Ahorro se actualiza en recalculateValues()

        // Paso 2: Dirección y despacho
        const summaryDetails2 = document.getElementById('summary-details-2');
        if (summaryDetails2) {
            if (shippingMethod === 'express') {
                const activeAddr = document.querySelector('#addressSection .addressCard.active');
                if (activeAddr) {
                    const text = activeAddr.querySelector('.addressText').textContent.replace('Mi Casa:', '').replace('Trabajo:', '').trim();
                    summaryDetails2.textContent = `Envío Express a: ${text}`;
                    localStorage.setItem(CHECKOUT_STORAGE_KEYS.addressText, text);
                } else {
                    summaryDetails2.textContent = 'Falta seleccionar dirección de envío';
                }
            } else {
                const activeStore = document.querySelector('#storePickupSection .addressCard.active');
                if (activeStore) {
                    const text = activeStore.querySelector('.addressText').textContent.replace('Belen Centro:', '').replace('Belen Providencia:', '').trim();
                    summaryDetails2.textContent = `Retiro en tienda: ${text}`;
                    localStorage.setItem(CHECKOUT_STORAGE_KEYS.addressText, text);
                } else {
                    summaryDetails2.textContent = 'Falta seleccionar local de retiro';
                }
            }
            localStorage.setItem(CHECKOUT_STORAGE_KEYS.despachoType, shippingMethod);
        }

        // Paso 3: Productos se actualiza en recalculateValues()

        // Paso 4: Resumen
        const summaryDetails4 = document.getElementById('summary-details-4');
        const finalTotalEl = document.getElementById('summary-total');
        if (summaryDetails4 && finalTotalEl) {
            summaryDetails4.textContent = `Total: ${finalTotalEl.textContent} confirmado`;
        }

        // Paso 5: Pago
        const summaryDetails5 = document.getElementById('summary-details-5');
        if (summaryDetails5) {
            const activePaymentCard = document.querySelector('.paymentCard.active:not(.hidden)');
            if (!PAYMENTS_ENABLED) {
                summaryDetails5.textContent = 'Pago online disponible muy pronto';
            } else if (activePaymentCard) {
                const method = activePaymentCard.dataset.method;
                if (method === 'webpay') summaryDetails5.textContent = 'Webpay Plus seleccionado';
                else if (method === 'mercadopago') summaryDetails5.textContent = 'Mercado Pago seleccionado';
                else if (method === 'tienda') summaryDetails5.textContent = 'Pago en tienda física';
            } else {
                summaryDetails5.textContent = 'Falta seleccionar método de pago';
            }
        }
    }

    // Delegación de eventos para botones "Continuar" y "Volver" dentro de las tarjetas
    document.addEventListener('click', (e) => {
        const btnContinue = e.target.closest('.btnContinueStep');
        if (btnContinue) {
            const nextStep = parseInt(btnContinue.dataset.next, 10);
            maxConfirmedStep = Math.max(maxConfirmedStep, nextStep - 1);
            setActiveStep(nextStep);
            return;
        }

        const btnBack = e.target.closest('.btnBackStep');
        if (btnBack) {
            const prevStep = parseInt(btnBack.dataset.prev, 10);
            setActiveStep(prevStep);
            return;
        }

        // Clic en botón "Modificar ✎" del resumen colapsado
        const btnEdit = e.target.closest('.btnEditStep');
        if (btnEdit) {
            const targetStep = parseInt(btnEdit.dataset.target, 10);
            setActiveStep(targetStep);
            return;
        }

        const ticketItem = e.target.closest('.ticketStepItem');
        if (ticketItem) {
            const stepNum = parseInt(ticketItem.dataset.target, 10);
            if (stepNum <= maxConfirmedStep + 1) {
                setActiveStep(stepNum);
            }
            return;
        }

        const checklistDot = e.target.closest('.checklistDot');
        if (checklistDot) {
            const stepNum = parseInt(checklistDot.dataset.step, 10);
            if (stepNum <= maxConfirmedStep + 1) {
                setActiveStep(stepNum);
            }
            return;
        }
    });

    // ==========================================================================
    // 4. MÓDULO A: CONTROLADORES DE DIRECCIÓN Y ENVÍO
    // ==========================================================================
    const shipExpressCard = document.getElementById('ship-express');
    const shipPreferenteCard = document.getElementById('ship-preferente');
    const addressSection = document.getElementById('addressSection');
    const storePickupSection = document.getElementById('storePickupSection');

    // Cambiar a despacho Express
    shipExpressCard.addEventListener('click', () => {
        shippingMethod = 'express';
        shipExpressCard.classList.add('active');
        shipPreferenteCard.classList.remove('active');
        addressSection.classList.remove('hidden');
        storePickupSection.classList.add('hidden');
        recalculateValues();
    });

    // Cambiar a retiro Preferente
    shipPreferenteCard.addEventListener('click', () => {
        shippingMethod = 'preferente';
        shipPreferenteCard.classList.add('active');
        shipExpressCard.classList.remove('active');
        addressSection.classList.add('hidden');
        storePickupSection.classList.remove('hidden');
        recalculateValues();
    });

    // Seleccionar dirección o local
    document.addEventListener('click', (e) => {
        const addrCard = e.target.closest('.addressCard');
        if (addrCard) {
            const container = addrCard.closest('.addressesList, .storesList');
            if (container) {
                container.querySelectorAll('.addressCard').forEach(c => {
                    c.classList.remove('active');
                    const indicator = c.querySelector('.selectionIndicator');
                    if (indicator) indicator.innerHTML = '<i class="bi bi-circle"></i>';
                });
                addrCard.classList.add('active');
                const indicator = addrCard.querySelector('.selectionIndicator');
                if (indicator) indicator.innerHTML = '<i class="bi bi-check-circle-fill"></i>';
                recalculateValues();
            }
        }
    });

    // Formulario de Agregar Dirección
    const btnAddNewAddress = document.getElementById('btnAddNewAddress');
    const newAddressForm = document.getElementById('newAddressForm');
    const btnCancelAddress = document.getElementById('btnCancelAddress');
    const btnSaveAddress = document.getElementById('btnSaveAddress');

    btnAddNewAddress.addEventListener('click', () => {
        newAddressForm.classList.add('active');
        btnAddNewAddress.style.display = 'none';
        window.dispatchEvent(new Event('resize'));
    });

    btnCancelAddress.addEventListener('click', () => {
        newAddressForm.classList.remove('active');
        btnAddNewAddress.style.display = 'flex';
        // Limpiar inputs
        document.getElementById('addrAlias').value = '';
        document.getElementById('addrStreet').value = '';
        document.getElementById('addrCommune').value = '';
        window.dispatchEvent(new Event('resize'));
    });

    btnSaveAddress.addEventListener('click', () => {
        const alias = document.getElementById('addrAlias').value.trim();
        const street = document.getElementById('addrStreet').value.trim();
        const commune = document.getElementById('addrCommune').value.trim();

        if (!street || !commune) {
            alert('Por favor ingresa la calle y la comuna.');
            return;
        }

        const cleanAlias = alias || 'Nueva Dirección';

        // Crear dinámicamente la nueva tarjeta de dirección
        const newCard = document.createElement('div');
        newCard.className = 'addressCard active';
        newCard.dataset.id = `addr-${Date.now()}`;
        newCard.innerHTML = `
            <div class="addressCardContent">
                <i class="bi bi-geo-alt-fill"></i>
                <div class="addressDetails">
                    <p class="addressText"><strong>${cleanAlias}:</strong> ${street}</p>
                    <p class="addressCity">${commune}, Región Metropolitana</p>
                </div>
            </div>
            <span class="selectionIndicator"><i class="bi bi-check-circle-fill"></i></span>
        `;

        // Desactivar direcciones previas
        const list = document.querySelector('.addressesList');
        list.querySelectorAll('.addressCard').forEach(c => {
            c.classList.remove('active');
            const indicator = c.querySelector('.selectionIndicator');
            if (indicator) indicator.innerHTML = '<i class="bi bi-circle"></i>';
        });

        // Insertar en la lista y activar
        list.appendChild(newCard);

        // Ocultar formulario
        newAddressForm.classList.remove('active');
        btnAddNewAddress.style.display = 'flex';

        // Limpiar inputs
        document.getElementById('addrAlias').value = '';
        document.getElementById('addrStreet').value = '';
        document.getElementById('addrCommune').value = '';

        recalculateValues();
        window.dispatchEvent(new Event('resize'));
    });

    // ==========================================================================
    // 5. MÓDULO B: CONTROLADORES DE CUPONES
    // ==========================================================================
    const btnApplyCoupon = document.getElementById('btnApplyCoupon');
    const couponInput = document.getElementById('couponCode');
    const couponMessage = document.getElementById('couponMessage');

    btnApplyCoupon.addEventListener('click', () => {
        const code = couponInput.value.trim().toUpperCase();

        if (!code) {
            couponMessage.textContent = 'Por favor ingresa un código.';
            couponMessage.className = 'feedbackMessage error';
            return;
        }

        // Simular cupones válidos
        if (code === 'BELEN26') {
            activeCoupon = { code: 'BELEN26', type: 'percent', value: 0.10 }; // 10% dcto
            couponMessage.textContent = '😎 ¡Cupón BELEN26 aplicado! Descuento del 10% en tu compra.';
            couponMessage.className = 'feedbackMessage success';
        } else if (code === 'BELENVERDE') {
            activeCoupon = { code: 'BELENVERDE', type: 'flat', value: 2000 }; // -$2.000 dcto plano
            couponMessage.textContent = '😎 ¡Cupón BELENVERDE aplicado! Ahorras $2.000 adicionales en tu total.';
            couponMessage.className = 'feedbackMessage success';
        } else {
            activeCoupon = null;
            couponMessage.textContent = '😕 Código no válido o vencido, revisa que esté bien escrito.';
            couponMessage.className = 'feedbackMessage error';
        }

        recalculateValues();
    });

    // ==========================================================================
    // 6. MÓDULO C: CANTIDADES Y ELIMINACIÓN DE PRODUCTOS
    // ==========================================================================

    // Controles de cantidad (+ y -)
    document.addEventListener('click', (e) => {
        const btnQty = e.target.closest('.btnQty');
        if (btnQty) {
            const row = btnQty.closest('.checkoutProductRow');
            // Filas del cart-service se gestionan desde React (CheckoutCartProducts)
            if (row?.dataset.cartManaged === 'true') return;

            const targetId = btnQty.dataset.target;
            const qtySpan = document.getElementById(`qty-${targetId}`);
            if (!qtySpan) return;
            let currentQty = parseInt(qtySpan.textContent, 10);

            if (btnQty.classList.contains('btnQtyMinus')) {
                if (currentQty > 1) {
                    qtySpan.textContent = currentQty - 1;
                }
            } else if (btnQty.classList.contains('btnQtyPlus')) {
                qtySpan.textContent = currentQty + 1;
            }

            recalculateValues();
        }
    });

    // Mostrar confirmación de eliminación segura
    document.addEventListener('click', (e) => {
        const btnDel = e.target.closest('.btnDeleteProduct');
        if (btnDel) {
            const row = btnDel.closest('.checkoutProductRow');
            if (row?.dataset.cartManaged === 'true') return;

            const targetId = btnDel.dataset.delete;
            document.getElementById(`confirm-${targetId}`)?.classList.add('active');
            return;
        }

        const btnCancelConfirm = e.target.closest('.btnConfirmNo');
        if (btnCancelConfirm) {
            const targetId = btnCancelConfirm.dataset.target;
            document.getElementById(`confirm-${targetId}`).classList.remove('active');
            return;
        }

        const btnYesConfirm = e.target.closest('.btnConfirmYes');
        if (btnYesConfirm) {
            const targetId = btnYesConfirm.dataset.target;
            const row = document.querySelector(`.checkoutProductRow[data-prod-id="${targetId}"]`);

            // Animación elástica de salida
            row.style.transform = 'scale(0.85)';
            row.style.opacity = '0';
            row.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease';

            setTimeout(() => {
                row.remove();

                // Si el carro queda vacío, mostrar aviso
                const remainingRows = document.querySelectorAll('.checkoutProductRow');
                if (remainingRows.length === 0) {
                    const container = document.getElementById('checkoutProductsContainer');
                    container.innerHTML = `
                        <div class="emptyCartState">
                            <i class="bi bi-cart-x-fill"></i>
                            <h3>Tu canasta de medicamentos está vacía</h3>
                            <p>Vuelve al catálogo para agregar remedios y continuar tu compra.</p>
                            <a href="/" class="btnPrimary">Volver a la Tienda</a>
                        </div>
                    `;
                }

                recalculateValues();
                window.dispatchEvent(new Event('resize'));
            }, 350);
        }
    });

    // ==========================================================================
    // 7. MÓDULO D: SELECCIÓN DE MÉTODO DE PAGO
    // ==========================================================================
    document.addEventListener('click', (e) => {
        const payCard = e.target.closest('.paymentCard:not(.hidden)');
        if (payCard) {
            document.querySelectorAll('.paymentCard').forEach(c => {
                c.classList.remove('active');
                const indicator = c.querySelector('.paymentSelectionIndicator');
                if (indicator) indicator.innerHTML = '<i class="bi bi-circle"></i>';
            });
            payCard.classList.add('active');
            const indicator = payCard.querySelector('.paymentSelectionIndicator');
            if (indicator) indicator.innerHTML = '<i class="bi bi-check-circle-fill"></i>';

            // Al seleccionar método de pago en el paso 5, marcamos el paso 5 como confirmado
            maxConfirmedStep = Math.max(maxConfirmedStep, 5);

            recalculateValues();
        }
    });

    // ==========================================================================
    // 8. ACCIÓN FINAL DE ENVÍO Y REDIRECCIÓN
    // ==========================================================================
    const submitBtn = document.getElementById('btnSubmitCheckout');
    const mobileStickyBtn = document.getElementById('btnMobileStickySubmit');

    function performCheckoutSubmit(e) {
        e.preventDefault();

        if (!PAYMENTS_ENABLED) {
            for (let i = 1; i < stepsCount; i++) {
                if (!isStepValid(i)) {
                    setActiveStep(i);
                    return;
                }
            }
            setActiveStep(stepsCount);
            return;
        }

        if (submitBtn.classList.contains('disabled')) {
            // Si falta información, expandir el primer módulo que tenga error
            for (let i = 1; i <= stepsCount; i++) {
                if (!isStepValid(i)) {
                    setActiveStep(i);
                    return;
                }
            }
            return;
        }

        const selectedMethodEl = document.querySelector('.paymentCard.active:not(.hidden)');
        const method = selectedMethodEl?.dataset?.method || 'webpay';

        // Desactivar el botón y mostrar loader animado de pago seguro
        submitBtn.classList.add('disabled');
        submitBtn.innerHTML = `<i class="bi bi-arrow-repeat spin"></i> Conectando al portal seguro...`;

        if (mobileStickyBtn) {
            mobileStickyBtn.innerHTML = `<span>Procesando pago...</span> <i class="bi bi-arrow-repeat spin"></i>`;
            mobileStickyBtn.classList.add('disabled');
        }

        // Mercado Pago aún no integrado: flujo simulado
        if (method === 'mercadopago') {
            setTimeout(() => {
                onSuccess?.();
            }, 1500);
            return;
        }

        // Webpay / Pago en tienda → Transbank vía payment-service
        void (async () => {
            try {
                const amount = parseClpAmount(
                    document.getElementById('summary-total')?.textContent
                );
                if (amount < 1) {
                    throw new Error('El monto a pagar no es válido.');
                }

                const buyOrder = buildBuyOrder();
                const sessionId = (
                    localStorage.getItem('cartId') ||
                    `sess-${Date.now().toString(36)}`
                ).slice(0, 61);
                const returnUrl = `${window.location.origin}/pago/retorno`;

                // Snapshot del pedido para OMS (antes de salir a Transbank)
                const cart = await getCartService().getCart();
                if (!cart.items.length) {
                    throw new Error('Tu carrito está vacío.');
                }

                const subtotal = parseClpAmount(
                    document.getElementById('summary-subtotal')?.textContent
                ) || Math.round(cart.total);
                const shippingCost = parseClpAmount(
                    document.getElementById('summary-shipping')?.textContent
                );
                const discountInaug = parseClpAmount(
                    document.getElementById('val-discount-inauguration')?.textContent
                );
                const discountCaja = parseClpAmount(
                    document.getElementById('val-discount-caja')?.textContent
                );
                const discountCoupon = parseClpAmount(
                    document.getElementById('val-discount-coupon')?.textContent
                );
                const discount = discountInaug + discountCaja + discountCoupon;

                let customerEmail: string | undefined;
                let customerName =
                    localStorage.getItem('userName')?.trim() || 'Cliente web';
                try {
                    const userRaw = localStorage.getItem('user');
                    if (userRaw) {
                        const user = JSON.parse(userRaw) as {
                            fullName?: string;
                            email?: string;
                        };
                        if (user.fullName?.trim()) customerName = user.fullName.trim();
                        if (user.email?.trim()) customerEmail = user.email.trim();
                    }
                } catch {
                    // ignore
                }

                const draft: OrderDraft = {
                    buyOrder,
                    cartId: cart.cartId,
                    customerName,
                    customerEmail,
                    shippingMethod,
                    addressText:
                        localStorage.getItem(CHECKOUT_STORAGE_KEYS.addressText) ||
                        '',
                    paymentMethod: method,
                    items: cart.items.map((item) => {
                        const meta = getCartItemMeta(item.productId);
                        return {
                            productId: item.productId,
                            sku: meta?.sku,
                            name: item.name,
                            quantity: item.quantity,
                            unitPrice: item.price,
                            imageUrl: meta?.imageUrl,
                        };
                    }),
                    subtotal,
                    discount,
                    shippingCost,
                    total: amount,
                    createdAt: new Date().toISOString(),
                };
                saveOrderDraft(draft);

                // Borrador en servidor + cookie para crear OMS en /pago/retorno
                const prepareRes = await fetch("/api/orders/prepare", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ draft }),
                    cache: "no-store",
                });
                if (!prepareRes.ok) {
                    const prep = await prepareRes.json().catch(() => null);
                    throw new Error(
                        (prep as { message?: string })?.message ||
                            "No se pudo preparar el pedido antes del pago"
                    );
                }
                console.info("[checkout] order prepared", await prepareRes.json().catch(() => null));

                sessionStorage.setItem(PAYMENT_STORAGE_KEYS.buyOrder, buyOrder);
                sessionStorage.setItem(PAYMENT_STORAGE_KEYS.amount, String(amount));
                try {
                    localStorage.setItem(PAYMENT_STORAGE_KEYS.buyOrder, buyOrder);
                } catch {
                    // ignore
                }

                const { token, url } = await createWebpayTransaction({
                    buyOrder,
                    sessionId,
                    amount,
                    returnUrl,
                });

                sessionStorage.setItem(PAYMENT_STORAGE_KEYS.token, token);
                redirectToWebpay(url, token);
            } catch (err) {
                const message =
                    err instanceof Error
                        ? err.message
                        : 'No se pudo iniciar el pago. Intenta nuevamente.';
                submitBtn.classList.remove('disabled');
                submitBtn.innerHTML = `<i class="bi bi-shield-fill-check"></i> <span>Pago Seguro</span>`;
                if (mobileStickyBtn) {
                    mobileStickyBtn.classList.remove('disabled');
                    mobileStickyBtn.innerHTML = `Confirmar y Pagar <i class="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>`;
                }
                window.alert(message);
                recalculateValues();
            }
        })();
    }

    submitBtn.addEventListener('click', performCheckoutSubmit);
    if (mobileStickyBtn) {
        mobileStickyBtn.addEventListener('click', performCheckoutSubmit);
    }

    // Mensaje si Transbank rechazó / canceló el pago
    const pagoStatus = new URLSearchParams(window.location.search).get('pago');
    if (pagoStatus === 'rechazado' || pagoStatus === 'cancelado' || pagoStatus === 'error') {
        const messages = {
            rechazado: 'El pago fue rechazado. Puedes intentar nuevamente.',
            cancelado: 'El pago fue cancelado o expiró. Puedes intentar nuevamente.',
            error: 'Hubo un problema al confirmar el pago. Intenta nuevamente.',
        };
        window.alert(messages[pagoStatus] || messages.error);
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
    }

    // Inicializar valores de la compra al arrancar la pantalla
    setActiveStep(1, true);

    window.addEventListener('belen:checkout-recalc', recalculateValues);
    // Primera pasada por si el carrito React ya pintó filas
    recalculateValues();

}

export function destroyCheckout(): void {
  checkoutInitialized = false;
}
