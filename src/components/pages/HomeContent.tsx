'use client';

import Link from "next/link";
import ProductMasterCard from "@/components/catalog/ProductMasterCard";
import type { ProductCollectionItem } from "@/lib/catalog";
import { buildCategoriasHref } from "@/lib/catalog/categoryTree";
import {
  FEATURED_CATEGORIES,
  resolveFeaturedCategoryHref,
} from "@/lib/catalog/featuredCategories";

interface HomeContentProps {
  popularesItems?: ProductCollectionItem[];
  naturalItems?: ProductCollectionItem[];
  beautyItems?: ProductCollectionItem[];
}

interface OfferSliderProps {
  moduleClass: string;
  masterClass: string;
  sliderId: string;
  sliderBg: string;
  navClass: string;
  items: ProductCollectionItem[];
}

function OfferSlider({
  moduleClass,
  masterClass,
  sliderId,
  sliderBg,
  navClass,
  items,
}: OfferSliderProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={`snapModule ${moduleClass}`}>
      <div className="contentWrapper">
        <div className={masterClass}>
          <div
            className={`sliderProduct ${sliderBg}`}
            id={sliderId}
            data-item-width-mobile="66"
            data-item-width-tablet="40"
            data-item-width-pc="25"
            data-show-items-pc="3"
          >
            <button
              className={`sliderBtn sliderPrev ${navClass}Prev`}
              type="button"
              aria-label="Anterior slide"
            >
              <i className="bi bi-chevron-left" aria-hidden="true" />
            </button>
            <button
              className={`sliderBtn sliderNext ${navClass}Next`}
              type="button"
              aria-label="Siguiente slide"
            >
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </button>

            <div className="sliderTrack">
              {items.map((item, index) => (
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
  );
}

export default function HomeContent({
  popularesItems = [],
  naturalItems = [],
  beautyItems = [],
}: HomeContentProps) {
  return (
    <>
      <div className="snapModule heroSlider">
                <div className="contentWrapper sliderWrapper">
                    <div className="modHero">

                        <div className="modHeroCard modHeroCard--active colorSlideOne">


                            <div className="heroInfo cardOne">
                                <p className="heroDate">Hasta el 15 de Julio</p>
                                <h2 className="heroTitle">
                                  Mes del cuidado<span className="break" /> de la piel
                                </h2>
                                <h3 className="heroLead">
                                  Descuentos en todas las cremas y bloqueadores.
                                </h3>
                                <Link
                                    href={buildCategoriasHref("belleza")}
                                    className="buttomHero"
                                    style={{ textDecoration: "none" }}
                                >
                                    <span className="heroButtomtext">Ver Productos</span>
                                </Link>
                            </div>

                            <div className="bginfoHero bgOne"></div>

                            <div className="heroImage">
                                <img src="/static/images/hero_slide_01.png" alt="Cremas y bloqueadores con descuentos"
                                    className="heroImageMove" />
                            </div>

                            <div className="heroGradientProtector"></div>

                        </div>

                        <div className="modHeroCard modHeroCard--next colorSlideTwo">

                            <div className="heroInfo">
                                <p className="heroDate">Hasta el 30 de Agosto</p>
                                <h2 className="heroTitle">Bienvenidos a<span className="break"></span> nuestro sitio</h2>
                                <h3 className="heroLead">Te regalamos un descuento en tu primera compra.</h3>
                                <div className="buttomHero">
                                    <p className="heroButtomtext">Ver Detalles</p>
                                </div>
                            </div>

                            <div className="bginfoHero bgTwo"></div>

                            <div className="heroImage">
                                <img src="/static/images/hero_slide_02.png" alt="Descuento primera compra"
                                    className="heroImageMove" />
                            </div>

                            <div className="heroGradientProtector"></div>

                        </div>

                        <div className="modHeroCard colorSlideThree">

                            <div className="heroInfo cardThree">
                                <p className="heroDate">Belen Express y Preferente</p>
                                <h2 className="heroTitle">Recibe como<span className="break"></span> tú prefieras</h2>
                                <h3 className="heroLead">Belén Express y Preferente, local o despacho.</h3>
                                <div className="buttomHero">
                                    <p className="heroButtomtext">Conoce más</p>
                                </div>
                            </div>

                            <div className="bginfoHero bgThree"></div>

                            <div className="heroImage">
                                <img src="/static/images/hero_slide_03.png" alt="Descuento primera compra"
                                    className="heroImageMove" />
                            </div>

                            <div className="heroGradientProtector"></div>

                        </div>

                        <div className="heroPreviews">
                            <div className="heroPreview heroPreview--active previewColorOne">
                                <img src="/static/images/hero_slide_01.png" alt="Preview 1" />
                            </div>
                            <div className="heroPreview previewColorTwo">
                                <img src="/static/images/hero_slide_02.png" alt="Preview 2" />
                            </div>
                            <div className="heroPreview previewColorThree">
                                <img src="/static/images/hero_slide_03.png" alt="Preview 3" />
                            </div>
                        </div>

                        <div className="heroProgress">
                            <div className="heroProgressBar"></div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="snapModule catTitle">
                <div className="contentWrapper titleWrapper">
                    <div className="captionsMaster">
                        <div className="captionDisplay">
                            <div className="captionsIcon iconCategories"></div>
                            <p className="captionTitle">Categorías<span className="break"> destacadas</span></p>
                            <div className="moreButtomSmall">
                                <Link href="/categoria" className="moreButtomTextcont" style={{ textDecoration: "none", color: "inherit" }}>
                                    <p className="moreButtomtextSmall">ver todos</p>
                                </Link>
                                <div className="iconSeemoreSmall"></div>
                            </div>
                            <p className="captionLead">Puedes selecciona una categoria, <strong>si necesitas buscar
                                    tranquilo</strong>
                                podrás encontrar el producto que buscas.

                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="snapModule catContent">
                <div className="contentWrapper">
                    <div className="categoriesContent">
                        <ul className="categoriesLayout">
                            {FEATURED_CATEGORIES.map((cat) => (
                            <li className="categoriesButton" key={cat.slug}>
                                <Link
                                    href={resolveFeaturedCategoryHref(cat.slug)}
                                    style={{ textDecoration: "none", color: "inherit", display: "contents" }}
                                >
                                    <div className="categoriesContainer">
                                        <div className={`categoriesButtom${cat.slug === "bebes" ? " categoriesbutton" : ""}`}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                className="categoriesButtomImage"
                                                src={cat.homeImage}
                                                alt={cat.name}
                                            />
                                        </div>
                                    </div>
                                    <p className="categoriesTitleButton">{cat.name}</p>
                                </Link>
                            </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="snapModule popTitle">

                <div className="bannerBestsellers">
                    <div className="bestsellersImage"></div>
                    <div className="topBestsellers"></div>
                </div>

                <div className="contentWrapper bestSellers titleWrapper">
                    <div className="captionsMaster bestellersMargin">
                        <div className="captionDisplay">
                            <div className="captionsIcon iconBestsellers"></div>
                            <p className="captionTitle">Populares de<span className="break"> Belén.</span></p>
                            <div className="moreButtomSmall">
                                <Link href={buildCategoriasHref("vitaminas-y-suplementos")} className="moreButtomTextcont" style={{ textDecoration: "none", color: "inherit" }}>
                                    <p className="moreButtomtextSmall">ver todos</p>
                                </Link>
                                <div className="iconSeemoreSmall"></div>
                            </div>
                            <p className="captionLead">Estos productos son los que <strong>más compran nuestros
                                    clientes</strong> Belén.</p>
                        </div>
                    </div>


                </div>
            </div>
            <div className="snapModule popContentFull">
                <div className="contentWrapper wrapperBestsellers">
                    <div className="bestsellersProduct">
                        {popularesItems.map((item) => (
                            <ProductMasterCard
                                key={item.productId || item.sku}
                                item={item}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="snapModule storeBelen">
                <div className="contentWrapper">
                    <div className="storebelenMaster">

                        <div className="imgPharmCont">
                            <img className="imageLocalPharm" src="/static/images/farmacia_08.jpg" alt="farmacia belen" />
                        </div>

                        <div className="storebelenContainer">

                            <div className="infoUbicationCard">

                                <div className="ubicationcardTop">

                                    <div className="iconUbicationsearch">
                                        <i className="bi bi-geo-alt-fill"></i>
                                    </div>

                                    <div className="ubidataTopcont">
                                        <p className="ubicationTitleText">Tu Belén más cercana</p>
                                        <p className="ubicationComuna">Comuna de Conchalí</p>
                                    </div>

                                </div>
                                <div className="ubicationcardDown">

                                    <div className="ubidataContainer">
                                        <div className="ubidataContleft">
                                            <p className="ubicationInfoTitle">Dirección</p>
                                        </div>
                                        <div className="ubidataContright">
                                            <p className="ubicationTextBallon">Av. Independencia 4884</p>
                                        </div>
                                    </div>

                                    <div className="ubidataContainer">
                                        <div className="ubidataContleft">
                                            <p className="ubicationInfoTitle">Atención</p>
                                        </div>
                                        <div className="ubidataContright">
                                            <p className="ubicationTextBallon"> 09:00am</p>
                                            <p className="ubicationTextBallon"> 21:00pm</p>
                                        </div>
                                    </div>

                                    <div className="ubidataContainer">
                                        <div className="ubidataContleft">
                                            <p className="ubicationInfoTitle">Teléfono</p>
                                        </div>
                                        <div className="ubidataContright">
                                            <p className="ubicationTextBallon">(+56 2) 2771 2800</p>
                                        </div>
                                    </div>

                                </div>

                            </div>

                            <div className="mapPharmgoogle">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d857.7546906548039!2d-70.68099183830907!3d-33.38485368517333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9662c687c54608d1%3A0x10e9c8f2a837ab44!2sFarmacia%20Belen!5e0!3m2!1ses!2scl!4v1777333276297!5m2!1ses!2scl"
                                    width="100%" height="100%" style={{ border: '0' }} allowFullScreen loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"></iframe>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {naturalItems.length > 0 && (
            <div className="snapModule natlOfferTitle">
                <div className="contentWrapper">
                    <div className="captionsMaster">
                        <div className="captionDisplay">
                            <div className="captionsIcon iconNatural"></div>
                            <p className="captionTitle">Ofertas en <span className="break">Natural</span></p>
                            <div className="moreButtomSmall">
                                <Link href={resolveFeaturedCategoryHref("natural")} className="moreButtomTextcont" style={{ textDecoration: "none", color: "inherit" }}>
                                    <p className="moreButtomtextSmall">ver todos</p>
                                </Link>
                                <div className="iconSeemoreSmall"></div>
                            </div>
                            <p className="captionLead">Te preparamos una selección de productos naturales, con las
                                <strong>mejores ofertas y descuentos</strong> para ti.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            )}
            <OfferSlider
                moduleClass="natlOfferContent"
                masterClass="offerNaturalMaster"
                sliderId="slider-natural"
                sliderBg="slidebgNatural"
                navClass="natural"
                items={naturalItems}
            />

            <div className="snapModule promoAdOne">
                <div className="contentWrapper">
                    <div className="publicityMiddleMaster">
                        <div className="bannerMidlle">
                            <div className="bannermiddleCont">
                                <div className="bannermiddleImage">
                                    <img className="bannermidImageBg" src="/static/images/bannerMiddle_home.jpg" alt="" />
                                </div>
                                <div className="bannermiddleTextContainer">
                                    <div className="bannermiddleText">
                                        <div className="bannermiddleHeader">
                                            <div className="logoExpress"></div>
                                            <div className="containertextmiddleheader">
                                                <p className="bannermiddleTextTitle">Belén Express</p>
                                                <p className="bannermiddleTextSub">Farmacia Belén Online</p>
                                            </div>
                                        </div>
                                        <p className="bannermiddleTextLead"><strong>Hola! 👋</strong><br /> Creamos para ti un
                                            servicio de
                                            entrega express
                                            enfocándonos en la rapidez y seguridad de tu medicamentos.</p>
                                        <p className="bannermiddleTextLead">Nuestra marcha blanca empieza en...</p>
                                        <p className="bannermiddleTextLead">🥳 <strong>Independencia!!!</strong></p>
                                        <button className="bannermiddleButton">
                                            Conoce el Servicio
                                            <i className="bi bi-arrow-right-circle"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {beautyItems.length > 0 && (
            <div className="snapModule beautyOfferTitle">
                <div className="contentWrapper titleWrapper">
                    <div className="captionsMaster">
                        <div className="captionDisplay">
                            <div className="captionsIcon iconBeauty"></div>
                            <p className="captionTitle">Ofertas en<span className="break"> Belleza</span></p>
                            <div className="moreButtomSmall">
                                <Link href={resolveFeaturedCategoryHref("belleza")} className="moreButtomTextcont" style={{ textDecoration: "none", color: "inherit" }}>
                                    <p className="moreButtomtextSmall">ver todos</p>
                                </Link>
                                <div className="iconSeemoreSmall"></div>
                            </div>
                            <p className="captionLead">Te preparamos una selección de productos en para el cuidado
                                <strong>de ti</strong> al mejor precio.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            )}
            <OfferSlider
                moduleClass="beautyOfferContent"
                masterClass="offerBeautyMaster"
                sliderId="slider-beauty"
                sliderBg="slidebgBeauty"
                navClass="belleza"
                items={beautyItems}
            />

            <div className="snapModule promoAdTwo">
                <div className="contentWrapper">
                    <div className="publicityBottomMaster">
                        <div className="contnoProduct">
                            <div className="bannerNoproduct">
                                <div className="textContNoProduct">
                                    <p className="noproductTitle">Buscas un remedio y<br /> ... no está!!</p>
                                    <p className="noproductLead">No te preocupes si no aparecio, un llamado telefónico y
                                        nosotros te
                                        lo conseguimos con el mismo cariño y rapidez de siempre.</p>
                                </div>
                                <div className="imageContNoProduct">
                                    <img src="/static/images/Banner_sinProducto.png"
                                        alt="No se encontraron tu productos" />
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
                                <p className="linkInfolegal">Politicas de Privacidad</p>
                                <p className="linkInfolegal">Termino y Condiciones</p>
                            </div>
                            <div className="footerLegal colTwo">
                                <p className="linkInfolegal">Despacho</p>
                                <p className="linkInfolegal">Politicas de Privacidad</p>
                                <p className="linkInfolegal">Termino y Condiciones</p>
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
