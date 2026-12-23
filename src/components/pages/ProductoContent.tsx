'use client';

import type {
  CatalogProduct,
  ProductCollectionItem,
  RelatedProductsResponse,
} from "@/lib/catalog";
import ProductMasterCard from "@/components/catalog/ProductMasterCard";
import ProductPrimarySection from "@/components/pages/ProductPrimarySection";

interface ProductoContentProps {
  product: CatalogProduct;
  relatedItems?: ProductCollectionItem[];
  relatedBasis?: RelatedProductsResponse["basis"];
  relatedIngredient?: string | null;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function ProductoContent({
  product,
  relatedItems = [],
  relatedBasis = "none",
  relatedIngredient = null,
}: ProductoContentProps) {
  return (
    <>
      <ProductPrimarySection product={product} />

            {relatedItems.length > 0 && (
            <>
            <div className="snapModule beautyOfferTitle">
                <div className="contentWrapper titleWrapper">
                    <div className="captionsMaster">
                        <div className="captionDisplay">
                            <div className="captionsIcon iconRelationProduct"></div>
                            <p className="captionTitle">Otros clientes<span className="break"> Belén vieron</span></p>
                            {relatedBasis === "activeIngredient" && relatedIngredient ? (
                                <p className="captionLead">
                                    Productos con el mismo principio activo:{" "}
                                    <strong>{capitalize(relatedIngredient)}</strong>.
                                </p>
                            ) : (
                                <p className="captionLead">
                                    Te sugerimos productos de la <strong>misma categoría</strong> que
                                    cuidan de tu bienestar.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="snapModule productContent">
                <div className="contentWrapper">
                    <div className="offerBeautyMaster">
                        <div
                            className="sliderProduct slidebgProductPage"
                            id="slider-product"
                            data-item-width-mobile="66"
                            data-item-width-tablet="40"
                            data-item-width-pc="25"
                            data-show-items-pc="3"
                        >
                            <button className="sliderBtn sliderPrev productPrev" type="button" aria-label="Anterior slide">
                                <i className="bi bi-chevron-left" aria-hidden="true"></i>
                            </button>
                            <button className="sliderBtn sliderNext productNext" type="button" aria-label="Siguiente slide">
                                <i className="bi bi-chevron-right" aria-hidden="true"></i>
                            </button>

                            <div className="sliderTrack">
                                {relatedItems.map((item, index) => (
                                    <div className="sliderItem" key={item.productId || item.sku || index}>
                                        <ProductMasterCard
                                            item={item}
                                            className="cardproductMaster heightSlider"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            </>
            )}

            <div className="snapModule promoAdTwo">
                <div className="contentWrapper">
                    <div className="publicityBottomMaster">
                        <div className="contnoProduct">
                            <div className="bannerNoproduct">
                                <div className="textContNoProduct">
                                    <p className="noproductTitle">Buscas un remedio y<br /> ... no está!!</p>
                                    <p className="noproductLead">No te preocupes si no apareció, un llamado telefónico y
                                        nosotros te lo conseguimos con el mismo cariño y rapidez de siempre.</p>
                                </div>
                                <div className="imageContNoProduct">
                                    <img src="/static/images/Banner_sinProducto.png"
                                        alt="No se encontraron tus productos" />
                                </div>
                                <div className="benefitsContNoProduct">
                                    <p className="noproductBenefits"> Te lo traemos ✓</p>
                                    <p className="noproductBenefits"> Al mejor precio ✓</p>
                                    <p className="noproductBenefits"> Cuidamos de ti ✓</p>
                                </div>
                            </div>
                            <div className="infoNoproduct">
                                <div className="contbuttonCall">
                                    <div className="button-7"><i className="bi bi-telephone-fill"></i></div>
                                    <p className="noproductTel"> <a href="tel:+56951051609">Conversa con nosotros</a></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="snapModule mainFooter">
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
