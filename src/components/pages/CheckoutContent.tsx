"use client";

export default function CheckoutContent() {
  return (
    <>
<div className="snapModule checkoutStepSection">
                <div className="contentWrapper checkoutContentWrapper">

                    <div className="checkoutProgressHeader">
                        <div className="progressStepsContainer">
                            <div className="progressStep active" id="prog-step-1" data-step="1">
                                <div className="stepIndicator">1</div>
                                <span className="stepLabel">Ahorro</span>
                            </div>
                            <div className="progressLine"></div>
                            <div className="progressStep" id="prog-step-2" data-step="2">
                                <div className="stepIndicator">2</div>
                                <span className="stepLabel">Despacho</span>
                            </div>
                            <div className="progressLine"></div>
                            <div className="progressStep" id="prog-step-3" data-step="3">
                                <div className="stepIndicator">3</div>
                                <span className="stepLabel">Productos</span>
                            </div>
                            <div className="progressLine"></div>
                            <div className="progressStep" id="prog-step-4" data-step="4">
                                <div className="stepIndicator">4</div>
                                <span className="stepLabel">Resumen</span>
                            </div>
                            <div className="progressLine"></div>
                            <div className="progressStep" id="prog-step-5" data-step="5">
                                <div className="stepIndicator">5</div>
                                <span className="stepLabel">Pago</span>
                            </div>
                        </div>
                    </div>

                    <div className="checkoutGrid">

                        <div className="checkoutStepsColumn">

                            
                            <div className="checkoutCard active" id="card-step-1" data-step="1">
                                <div className="checkoutCardHeader">
                                    <div className="checkoutCardTitle">
                                        <span className="cardStepBadge">1</span>
                                        <p className="labelSteps">• Paso 1 / 5</p>
                                        <h2>Beneficios y Descuentos</h2>
                                    </div>
                                    <span className="cardStatusCheck"><i className="bi bi-check-circle-fill"></i></span>
                                </div>

                                <div className="checkoutCardSummary" id="summary-step-1">
                                    <div className="summaryContent">
                                        <p className="summaryTitle">Beneficios aplicados:</p>
                                        <p className="summaryDetails" id="summary-details-1">Cargando...</p>
                                    </div>
                                    <button type="button" className="btnEditStep" data-target="1">Modificar ✎</button>
                                </div>

                                <div className="checkoutCardBody">
                                    <p className="sectionInstructions">Hemos verificado tus descuentos asociados,
                                        <strong>activa o
                                            desactiva los que prefieras</strong> en tu compra:
                                    </p>

                                    <div className="benefitsList">
                                        <div className="benefitItem">
                                            <div className="benefitInfo">
                                                <h4>Descuento Inauguración Farmacia</h4>
                                                <p>Descuento especial del 4% en tu primera compra en nuestro nuevo
                                                    sitio.</p>
                                                <span className="benefitBadge">Gratis</span>
                                            </div>
                                            <div className="benefitAction">
                                                <span className="benefitSavings" id="txt-saving-inauguration">-$1.080</span>
                                                <div className="benefitToggleWrapper">
                                                    <label className="toggleSwitch">
                                                        <input type="checkbox" id="switch-inauguration" defaultChecked />
                                                        <span className="toggleSlider"></span>
                                                    </label>
                                                    <span className="benefitStatusText" id="status-inauguration">Descuento
                                                        Aplicado</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="benefitItem">
                                            <div className="benefitInfo">
                                                <h4>Caja de Compensación Los Andes</h4>
                                                <p>Convenio preferencial del 7% de descuento por ser miembro
                                                    afiliado.</p>
                                                <span className="benefitBadge conveny">Convenio</span>
                                            </div>
                                            <div className="benefitAction">
                                                <span className="benefitSavings" id="txt-saving-caja">-$1.890</span>
                                                <div className="benefitToggleWrapper">
                                                    <label className="toggleSwitch">
                                                        <input type="checkbox" id="switch-caja" defaultChecked />
                                                        <span className="toggleSlider"></span>
                                                    </label>
                                                    <span className="benefitStatusText" id="status-caja">Descuento
                                                        Aplicado</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="couponSection">
                                        <p className="subSectionTitle">¿Tienes algún código de descuento promocional?</p>
                                        <div className="couponInputRow">
                                            <div className="loginCouponGroup" style={{ marginBottom: '0' }}>
                                                <i className="bi bi-postcard-heart-fill loginInputIcon"></i>
                                                <label htmlFor="couponCode" className="loginInputLabel">Código de
                                                    Descuento</label>
                                                <input type="text" id="couponCode" className="loginInputField couponField"
                                                    placeholder="Ej.: BELEN26" />
                                                <button type="button" className="btnPrimary couponButtom"
                                                    id="btnApplyCoupon">Canjear
                                                    Código</button>
                                            </div>
                                        </div>
                                        <div id="couponMessage" className="feedbackMessage"></div>
                                    </div>

                                    <div className="checkoutStepActions">
                                        <button type="button" className="btnContinueStep" data-next="2">Confirmar Descuentos
                                            y Seguir<i className="bi bi-arrow-right-circle stepIcon"></i></button>
                                    </div>
                                </div>
                            </div>

                            
                            <div className="checkoutCard" id="card-step-2" data-step="2">
                                <div className="checkoutCardHeader">
                                    <div className="checkoutCardTitle">
                                        <span className="cardStepBadge">2</span>
                                        <p className="labelSteps">• Paso 2 / 5</p>
                                        <h2>Dirección y Despacho</h2>
                                    </div>
                                    <span className="cardStatusCheck"><i className="bi bi-check-circle-fill"></i></span>
                                </div>

                                <div className="checkoutCardSummary" id="summary-step-2">
                                    <div className="summaryContent">
                                        <p className="summaryTitle">Dirección seleccionada:</p>
                                        <p className="summaryDetails" id="summary-details-2">Cargando...</p>
                                    </div>
                                    <button type="button" className="btnEditStep" data-target="2">Modificar ✎</button>
                                </div>

                                <div className="checkoutCardBody">
                                    <p className="sectionInstructions">Selecciona la forma en que deseas recibir tu pedido:
                                    </p>

                                    <div className="shippingOptionsGrid">

                                        <div className="shippingCard active" id="ship-preferente" data-type="preferente">
                                            <div className="shippingCardHeader">
                                                <div className="shippingCardInfo">
                                                    <h4>Belén Preferente<br />(Retiro en Farmacia)</h4>
                                                    <div className="shippingIcon">
                                                        <img src="/static/icons/IconCheckoutPreferente.svg" alt="" />
                                                    </div>
                                                    <p>Retiro gratis en farmacia. Tu pedido estará listo en 30 minutos.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="shippingPrice free">¡Gratis!</div>
                                        </div>

                                        <div className="shippingCard" id="ship-express" data-type="express">
                                            <div className="shippingCardHeader">
                                                <div className="shippingCardInfo">
                                                    <h4>Belén Express<br />(Despacho a Domicilio)</h4>
                                                    <div className="shippingIcon">
                                                        <img src="/static/icons/IconCheckoutExpress.svg" alt="" />
                                                    </div>
                                                    <p>Despacho directo a tu casa. Recibe hoy mismo en menos de 2 horas.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="shippingPrice">$2.500 (Aprox.)</div>
                                        </div>

                                    </div>

                                    
                                    <div id="addressSection" className="subSection hidden">
                                        <p className="subSectionTitle">Selecciona tu dirección guardada:</p>
                                        <div className="addressesList">
                                            <div className="addressCard active" data-id="addr-1">
                                                <div className="addressCardContent">
                                                    <i className="bi bi-geo-alt-fill"></i>
                                                    <div className="addressDetails">
                                                        <p className="addressText"><strong>Mi Casa:</strong> Av. Providencia
                                                            1240, Depto 402</p>
                                                        <p className="addressCity">Providencia, Región Metropolitana</p>
                                                    </div>
                                                </div>
                                                <span className="selectionIndicator"><i
                                                        className="bi bi-check-circle-fill"></i></span>
                                            </div>

                                            <div className="addressCard" data-id="addr-2">
                                                <div className="addressCardContent">
                                                    <i className="bi bi-geo-alt"></i>
                                                    <div className="addressDetails">
                                                        <p className="addressText"><strong>Trabajo:</strong> Calle Los
                                                            Aromos 450</p>
                                                        <p className="addressCity">Las Condes, Región Metropolitana</p>
                                                    </div>
                                                </div>
                                                <span className="selectionIndicator"><i className="bi bi-circle"></i></span>
                                            </div>
                                        </div>

                                        <button type="button" className="btnAddNewAddress " id="btnAddNewAddress">
                                            <i className="bi bi-plus-circle-fill"></i>Agregar nueva dirección
                                        </button>

                                        
                                        <div id="newAddressForm" className="hiddenForm">
                                            <div className="newAddressGrid">
                                                <div className="loginInputGroup">
                                                    <i className="bi bi-tag-fill loginInputIcon"></i>
                                                    <label htmlFor="addrAlias" className="loginInputLabel">Nombre (ej: Casa
                                                        Playa)</label>
                                                    <input type="text" id="addrAlias" className="loginInputField"
                                                        placeholder="Ej: Casa Abuela" />

                                                </div>
                                                <div className="loginInputGroup">
                                                    <i className="bi bi-geo-alt-fill loginInputIcon"></i>

                                                    <label htmlFor="addrStreet" className="loginInputLabel">Calle y
                                                        Número</label>
                                                    <input type="text" id="addrStreet" className="loginInputField"
                                                        placeholder="Ej: Av. Apoquindo 4500, Depto 102" />

                                                </div>
                                                <div className="loginInputGroup">
                                                    <i className="bi bi-map-fill loginInputIcon"></i>

                                                    <label htmlFor="addrCommune" className="loginInputLabel">Comuna</label>
                                                    <input type="text" id="addrCommune" className="loginInputField"
                                                        placeholder="Ej: Las Condes" />

                                                </div>
                                            </div>
                                            <div className="formButtons">
                                                <button type="button" className="btnSecondary"
                                                    id="btnCancelAddress">Cancelar</button>
                                                <button type="button" className="btnPrimary" id="btnSaveAddress">Guardar
                                                    Dirección</button>
                                            </div>
                                        </div>
                                    </div>

                                    
                                    <div id="storePickupSection" className="subSection">
                                        <p className="subSectionTitle">Selecciona el local de retiro:</p>
                                        <div className="storesList">
                                            <div className="addressCard active" data-id="store-1">
                                                <div className="addressCardContent">
                                                    <i className="bi bi-shop"></i>
                                                    <div className="addressDetails">
                                                        <p className="addressText"><strong>Belen Centro:</strong> Av.
                                                            Libertador Bernardo O'Higgins 980</p>
                                                        <p className="addressCity">Santiago Centro (Metro Universidad de
                                                            Chile)</p>
                                                    </div>
                                                </div>
                                                <span className="selectionIndicator"><i
                                                        className="bi bi-check-circle-fill"></i></span>
                                            </div>

                                            <div className="addressCard" data-id="store-2">
                                                <div className="addressCardContent">
                                                    <i className="bi bi-shop"></i>
                                                    <div className="addressDetails">
                                                        <p className="addressText"><strong>Belen Providencia:</strong> Av.
                                                            Nueva Providencia 2155</p>
                                                        <p className="addressCity">Providencia (Metro Los Leones)</p>
                                                    </div>
                                                </div>
                                                <span className="selectionIndicator"><i className="bi bi-circle"></i></span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="checkoutStepActions">
                                        <button type="button" className="btnBackStep" data-prev="1">
                                            <i className="bi bi-arrow-left-circle"></i>
                                            Volver a Descuentos</button>
                                        <button type="button" className="btnContinueStep" data-next="3">Confirmar Dirección
                                            y Continuar <i className="bi bi-arrow-right-circle"></i></button>
                                    </div>
                                </div>
                            </div>

                            
                            <div className="checkoutCard" id="card-step-3" data-step="3">
                                <div className="checkoutCardHeader">
                                    <div className="checkoutCardTitle">
                                        <span className="cardStepBadge">3</span>
                                        <p className="labelSteps">• Paso 3 / 5</p>
                                        <h2>Revisión de Productos</h2>
                                    </div>
                                    <span className="cardStatusCheck"><i className="bi bi-check-circle-fill"></i></span>
                                </div>

                                <div className="checkoutCardSummary" id="summary-step-3">
                                    <div className="summaryContent">
                                        <p className="summaryTitle">Carro de compra:</p>
                                        <p className="summaryDetails" id="summary-details-3">Cargando...</p>
                                    </div>
                                    <button type="button" className="btnEditStep" data-target="3">Modificar ✎</button>
                                </div>

                                <div className="checkoutCardBody">
                                    <p className="sectionInstructions">Revisa detalladamente tu lista de medicamentos antes
                                        de proceder al pago:</p>

                                    <div className="checkoutProductsList" id="checkoutProductsContainer">

                                        
                                        <div className="checkoutProductRow" data-prod-id="p1">
                                            <img src="/static/catalog/losartan.jpg" alt="Losartán Potásico"
                                                className="checkoutProductImg" />
                                            <div className="checkoutProductDetails">
                                                <div className="checkoutProductMain">
                                                    <h4>Losartán Potásico 50mg</h4>
                                                    <p className="productPack">Caja con 30 comprimidos recubiertos</p>
                                                </div>
                                                <div className="checkoutProductPriceRow">
                                                    <div className="qtyControls">
                                                        <button type="button" className="btnQty btnQtyMinus"
                                                            data-target="p1">−</button>
                                                        <span className="qtyValue" id="qty-p1">2</span>
                                                        <button type="button" className="btnQty btnQtyPlus"
                                                            data-target="p1">+</button>
                                                    </div>
                                                    <div className="priceContainer">
                                                        <span className="priceSubtotal" id="subtotal-p1">$5.980</span>
                                                        <span className="priceUnit">($2.990 c/u)</span>
                                                    </div>
                                                </div>
                                                <button type="button" className="btnDeleteProduct" data-delete="p1">
                                                    <i className="bi bi-trash3-fill"></i> Eliminar producto
                                                </button>

                                                <div className="deleteConfirmAlert" id="confirm-p1">
                                                    <p>¿Estás seguro de que quieres quitar este medicamento?</p>
                                                    <div className="confirmActions">
                                                        <button type="button" className="btnConfirmNo" data-target="p1">No,
                                                            mantener</button>
                                                        <button type="button" className="btnConfirmYes" data-target="p1">Sí,
                                                            quitar</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        
                                        <div className="checkoutProductRow" data-prod-id="p2">
                                            <img src="/static/catalog/neurobionta.jpg" alt="Neurobionta"
                                                className="checkoutProductImg" />
                                            <div className="checkoutProductDetails">
                                                <div className="checkoutProductMain">
                                                    <h4>Neurobionta Compuesto</h4>
                                                    <p className="productPack">Caja con 20 comprimidos recubiertos</p>
                                                </div>
                                                <div className="checkoutProductPriceRow">
                                                    <div className="qtyControls">
                                                        <button type="button" className="btnQty btnQtyMinus"
                                                            data-target="p2">−</button>
                                                        <span className="qtyValue" id="qty-p2">1</span>
                                                        <button type="button" className="btnQty btnQtyPlus"
                                                            data-target="p2">+</button>
                                                    </div>
                                                    <div className="priceContainer">
                                                        <span className="priceSubtotal" id="subtotal-p2">$12.490</span>
                                                        <span className="priceUnit">($12.490 c/u)</span>
                                                    </div>
                                                </div>
                                                <button type="button" className="btnDeleteProduct" data-delete="p2">
                                                    <i className="bi bi-trash3-fill"></i> Eliminar producto
                                                </button>

                                                <div className="deleteConfirmAlert" id="confirm-p2">
                                                    <p>¿Estás seguro de que quieres quitar este medicamento?</p>
                                                    <div className="confirmActions">
                                                        <button type="button" className="btnConfirmNo" data-target="p2">No,
                                                            mantener</button>
                                                        <button type="button" className="btnConfirmYes" data-target="p2">Sí,
                                                            quitar</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        
                                        <div className="checkoutProductRow" data-prod-id="p3">
                                            <img src="/static/catalog/magesio.jpg" alt="Magnesio"
                                                className="checkoutProductImg" />
                                            <div className="checkoutProductDetails">
                                                <div className="checkoutProductMain">
                                                    <h4>Magnesio Quelado 150mg</h4>
                                                    <p className="productPack">Frasco con 60 cápsulas blandas</p>
                                                </div>
                                                <div className="checkoutProductPriceRow">
                                                    <div className="qtyControls">
                                                        <button type="button" className="btnQty btnQtyMinus"
                                                            data-target="p3">−</button>
                                                        <span className="qtyValue" id="qty-p3">1</span>
                                                        <button type="button" className="btnQty btnQtyPlus"
                                                            data-target="p3">+</button>
                                                    </div>
                                                    <div className="priceContainer">
                                                        <span className="priceSubtotal" id="subtotal-p3">$8.530</span>
                                                        <span className="priceUnit">($8.530 c/u)</span>
                                                    </div>
                                                </div>
                                                <button type="button" className="btnDeleteProduct" data-delete="p3">
                                                    <i className="bi bi-trash3-fill"></i> Eliminar producto
                                                </button>

                                                <div className="deleteConfirmAlert" id="confirm-p3">
                                                    <p>¿Estás seguro de que quieres quitar este medicamento?</p>
                                                    <div className="confirmActions">
                                                        <button type="button" className="btnConfirmNo" data-target="p3">No,
                                                            mantener</button>
                                                        <button type="button" className="btnConfirmYes" data-target="p3">Sí,
                                                            quitar</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                    </div>

                                    <div className="checkoutStepActions">
                                        <button type="button" className="btnBackStep" data-prev="2">
                                            <i className="bi bi-arrow-left-circle"></i>
                                            Volver a
                                            Despacho</button>
                                        <button type="button" className="btnContinueStep" data-next="4">Confirmar Productos
                                            y Continuar <i className="bi bi-arrow-right-circle"></i></button>
                                    </div>
                                </div>
                            </div>

                            
                            <div className="checkoutCard" id="card-step-4" data-step="4">
                                <div className="checkoutCardHeader">
                                    <div className="checkoutCardTitle">
                                        <span className="cardStepBadge">4</span>
                                        <p className="labelSteps">• Paso 4 / 5</p>
                                        <h2>Resumen de tu Compra</h2>
                                    </div>
                                    <span className="cardStatusCheck"><i className="bi bi-check-circle-fill"></i></span>
                                </div>

                                <div className="checkoutCardSummary" id="summary-step-4">
                                    <div className="summaryContent">
                                        <p className="summaryTitle">Resumen de valores:</p>
                                        <p className="summaryDetails" id="summary-details-4">Cargando...</p>
                                    </div>
                                    <button type="button" className="btnEditStep" data-target="4">Modificar ✎</button>
                                </div>

                                <div className="checkoutCardBody">
                                    <p className="sectionInstructions">Verifica los detalles finales y costos calculados en
                                        tu ticket de compra:</p>

                                    <div className="excelSummaryContainer">
                                        <table className="excelSummaryTable">
                                            <thead>
                                                <tr>
                                                    <th>Detalle del Concepto</th>
                                                    <th className="text-right">Monto</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td>Subtotal Medicamentos</td>
                                                    <td className="text-right" id="excel-subtotal">$27.000</td>
                                                </tr>
                                                <tr id="excel-row-discount-inauguration" className="excelDiscountRow">
                                                    <td><i className="bi bi-check2-circle text-success"></i> Dcto.
                                                        Inauguración (4%)</td>
                                                    <td className="text-right text-success"
                                                        id="excel-val-discount-inauguration">-$1.080</td>
                                                </tr>
                                                <tr id="excel-row-discount-caja" className="excelDiscountRow">
                                                    <td><i className="bi bi-check2-circle text-success"></i> Dcto. Convenio
                                                        Caja (7%)</td>
                                                    <td className="text-right text-success" id="excel-val-discount-caja">
                                                        -$1.890</td>
                                                </tr>
                                                <tr id="excel-row-discount-coupon" className="excelDiscountRow hidden">
                                                    <td><i className="bi bi-check2-circle text-success"></i> Cupón Aplicado
                                                    </td>
                                                    <td className="text-right text-success" id="excel-val-discount-coupon">
                                                        -$0</td>
                                                </tr>
                                                <tr>
                                                    <td>Costo de Despacho</td>
                                                    <td className="text-right" id="excel-shipping">$2.500</td>
                                                </tr>
                                                <tr className="excelTotalRow">
                                                    <td><strong>Total Final a Pagar</strong></td>
                                                    <td className="text-right"><strong id="excel-total">$26.530</strong>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="checkoutStepActions">
                                        <button type="button" className="btnBackStep" data-prev="3">
                                            <i className="bi bi-arrow-left-circle"></i> Volver a
                                            Productos</button>
                                        <button type="button" className="btnContinueStep" data-next="5">Confirmar Resumen y
                                            Continuar <i className="bi bi-arrow-right-circle"></i></button>
                                    </div>
                                </div>
                            </div>

                            
                            <div className="checkoutCard" id="card-step-5" data-step="5">
                                <div className="checkoutCardHeader">
                                    <div className="checkoutCardTitle">
                                        <span className="cardStepBadge">5</span>
                                        <p className="labelSteps">• Paso 5 / 5</p>
                                        <h2>Método de Pago</h2>
                                    </div>
                                    <span className="cardStatusCheck"><i className="bi bi-check-circle-fill"></i></span>
                                </div>

                                <div className="checkoutCardSummary" id="summary-step-5">
                                    <div className="summaryContent">
                                        <p className="summaryTitle">Pago seleccionado:</p>
                                        <p className="summaryDetails" id="summary-details-5">Cargando...</p>
                                    </div>
                                    <button type="button" className="btnEditStep" data-target="5">Modificar ✎</button>
                                </div>

                                <div className="checkoutCardBody">
                                    <p className="sectionInstructions" id="paymentInstructions">Selecciona el método de pago
                                        seguro:</p>

                                    <div className="paymentMethodsGrid">
                                        
                                        <div className="paymentCard" id="pay-webpay" data-method="webpay">
                                            <div className="paymentLogo">
                                                <img src="/static/images/webpayLogo.jpg" alt="Webpay"
                                                    className="paymentLogoImg fallback bgWebpay" />
                                                <span className="paymentCardTitle">Webpay Plus (Débito o Crédito)</span>
                                            </div>
                                            <span className="paymentSelectionIndicator"><i className="bi bi-circle"></i></span>
                                        </div>

                                        
                                        <div className="paymentCard" id="pay-mercadopago" data-method="mercadopago">
                                            <div className="paymentLogo">
                                                <img src="/static/images/mercadopagoLogo.jpg" alt="Mercado Pago"
                                                    className="paymentLogoImg fallback bgMercado" />
                                                <span className="paymentCardTitle">Mercado Pago (Dinero o Tarjeta)</span>
                                            </div>
                                            <span className="paymentSelectionIndicator"><i className="bi bi-circle"></i></span>
                                        </div>

                                        
                                        <div className="paymentCard hidden" id="pay-tienda" data-method="tienda">
                                            <div className="paymentLogo">
                                                <i className="bi bi-shop paymentLogoIcon"
                                                    style={{ fontSize: '1.5rem', color: '#04b1a1', marginRight: '0.5rem' }}></i>
                                                <span className="paymentCardTitle">Pagar en Tienda (Al retirar)</span>
                                            </div>
                                            <span className="paymentSelectionIndicator"><i className="bi bi-circle"></i></span>
                                        </div>
                                    </div>

                                    <p className="securedMessage" id="paymentSecurityNotice"><i
                                            className="bi bi-shield-lock-fill"></i> Tu pago está protegido y cifrado con
                                        altos estándares de seguridad.</p>

                                    <div className="checkoutStepActions">
                                        <button type="button" className="btnBackStep" data-prev="4">
                                            <i className="bi bi-arrow-left-circle"></i>
                                            Volver a
                                            Resumen</button>
                                    </div>
                                </div>
                            </div>

                        </div>



                        
                        <div className="checkoutSummaryColumn">

                            <div className="checkoutBentoBox ticketBox">
                                <div className="ticketHeader">
                                    <i className="bi bi-file-earmark-check-fill ticketIcon"></i>
                                    <h3>Estado de tu Compra</h3>
                                </div>
                                <ul className="ticketStepsList">
                                    <li className="ticketStepItem done" id="ticket-step-1" data-target="1">
                                        <span className="ticketStatusIcon"><i className="bi bi-check-circle-fill"></i></span>
                                        <span className="ticketLabel">1. Beneficios de Ahorro</span>
                                        <span className="ticketActionLink">Ver</span>
                                    </li>
                                    <li className="ticketStepItem" id="ticket-step-2" data-target="2">
                                        <span className="ticketStatusIcon"><i className="bi bi-circle"></i></span>
                                        <span className="ticketLabel">2. Dirección y Despacho</span>
                                        <span className="ticketActionLink">Completar</span>
                                    </li>
                                    <li className="ticketStepItem" id="ticket-step-3" data-target="3">
                                        <span className="ticketStatusIcon"><i className="bi bi-circle"></i></span>
                                        <span className="ticketLabel">3. Revisión de Compra</span>
                                        <span className="ticketActionLink">Completar</span>
                                    </li>
                                    <li className="ticketStepItem" id="ticket-step-4" data-target="4">
                                        <span className="ticketStatusIcon"><i className="bi bi-circle"></i></span>
                                        <span className="ticketLabel">4. Resumen de Valores</span>
                                        <span className="ticketActionLink">Completar</span>
                                    </li>
                                    <li className="ticketStepItem" id="ticket-step-5" data-target="5">
                                        <span className="ticketStatusIcon"><i className="bi bi-circle"></i></span>
                                        <span className="ticketLabel">5. Método de Pago</span>
                                        <span className="ticketActionLink">Completar</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="checkoutBentoBox summaryValuesBox">
                                <h3>Resumen de Valores</h3>
                                <div className="summaryBreakdown">
                                    <div className="breakdownRow">
                                        <span>Subtotal Productos:</span>
                                        <span id="summary-subtotal">$27.000</span>
                                    </div>
                                    <div className="breakdownRow discount text-success" id="row-discount-inauguration">
                                        <span>Dcto. Inauguración (4%):</span>
                                        <span id="val-discount-inauguration">-$1.080</span>
                                    </div>
                                    <div className="breakdownRow discount text-success" id="row-discount-caja">
                                        <span>Dcto. Convenio Caja (7%):</span>
                                        <span id="val-discount-caja">-$1.890</span>
                                    </div>
                                    <div className="breakdownRow discount text-success hidden" id="row-discount-coupon">
                                        <span>Cupón Aplicado:</span>
                                        <span id="val-discount-coupon">-$0</span>
                                    </div>
                                    <div className="breakdownRow">
                                        <span>Costo de Despacho:</span>
                                        <span id="summary-shipping">$2.500</span>
                                    </div>
                                    <hr className="summaryDivider" />
                                    <div className="breakdownRow total">
                                        <span>Total Final:</span>
                                        <span id="summary-total">$26.530</span>
                                    </div>
                                </div>

                                <button type="button" className="btnCheckoutSubmit disabled" id="btnSubmitCheckout">
                                    <i className="bi bi-credit-card-2-back-fill"></i>
                                    <span>Ingresa los datos requeridos</span>
                                </button>

                                <p className="checkoutSecurityNotice"><i className="bi bi-check-circle-fill"></i> Compra
                                    protegida y autorizada por ISP de Farmacias Belén.</p>
                            </div>

                        </div>

                    </div>

                </div>
            </div>


            <div className="snapModuele mainFooter">
                <div className="dataMinsal">
                    <a href="tel:+566003607777">
                        <p className="telefonoMinsal">
                            <i className="bi bi-telephone-fill"></i>
                            &nbsp; Minsal 600 360 7777
                        </p>
                    </a>
                </div>

                <div className="footerMaster">
                    <div className="modFooter">
                        <div className="infoFooter">
                            <div className="footerLogo">
                                <div className="footerIconlogo"></div>
                            </div>
                            <div className="footerLegal colOne">
                                <p className="linkInfolegal">Despacho</p>
                                <p className="linkInfolegal">Políticas de Privacidad</p>
                                <p className="linkInfolegal">Términos y Condiciones</p>
                            </div>
                            <div className="footerLegal colTwo">
                                <p className="linkInfolegal">Despacho</p>
                                <p className="linkInfolegal">Políticas de Privacidad</p>
                                <p className="linkInfolegal">Términos y Condiciones</p>
                            </div>
                        </div>
                        <p className="footerLegaltext">Autorización expendido de Medicamentos ISP Res. Ex. 1796 del
                            27.04.2026</p>
                    </div>
                </div>
            </div>
    </>
  );
}
