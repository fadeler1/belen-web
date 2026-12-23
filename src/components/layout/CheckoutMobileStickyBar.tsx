import { PAYMENTS_ENABLED } from "@/lib/payment";

export default function CheckoutMobileStickyBar() {
  return (
    <div className="mobileStickyBar">
      <div className="stickyChecklist" id="mobile-sticky-checklist">
        <div className="checklistTitle">Pasos a Completar</div>
        <div className="checklistSteps">
          <div className="checklistDot active" data-step="1" id="stick-dot-1">
            1
          </div>
          <div className="checklistLine"></div>
          <div className="checklistDot" data-step="2" id="stick-dot-2">
            2
          </div>
          <div className="checklistLine"></div>
          <div className="checklistDot" data-step="3" id="stick-dot-3">
            3
          </div>
          <div className="checklistLine"></div>
          <div className="checklistDot" data-step="4" id="stick-dot-4">
            4
          </div>
          <div className="checklistLine"></div>
          <div className="checklistDot" data-step="5" id="stick-dot-5">
            5
          </div>
        </div>
      </div>

      <div className="stickyPayContainer hidden" id="mobile-sticky-payment">
        <div className="stickyBarTotal">
          <span className="stickyTotalLabel">Total a Pagar:</span>
          <span className="stickyTotalValue" id="mobile-sticky-total">
            $26.530
          </span>
        </div>
        <button type="button" className="btnMobileSubmit" id="btnMobileStickySubmit">
          {PAYMENTS_ENABLED ? (
            <>
              Confirmar y Pagar
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true" />
            </>
          ) : (
            <>
              Pago online muy pronto
              <i className="bi bi-hourglass-split" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
