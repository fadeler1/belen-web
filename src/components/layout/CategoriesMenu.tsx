"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  CATEGORIES_INDEX_PATH,
  buildCategoriasHref,
  resolveCategoryTheme,
} from "@/lib/catalog/categoryTree";
import type { CategoryTreeNode } from "@/lib/catalog/types";

let treeRequest: Promise<CategoryTreeNode[]> | null = null;

function loadCategoryTree(): Promise<CategoryTreeNode[]> {
  treeRequest ??= fetch("/api/categories/tree")
    .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
    .then((data: unknown) => (Array.isArray(data) ? data : []))
    .catch((error) => {
      treeRequest = null;
      throw error;
    });
  return treeRequest;
}

type LoadState = "idle" | "loading" | "ready" | "error";

const MAX_SUBCATEGORIES = 4;

/** Botón "Categorías" del header: mega-menú en desktop, acordeón en mobile. */
export default function CategoriesMenu() {
  const [open, setOpen] = useState(false);
  const [tree, setTree] = useState<CategoryTreeNode[]>([]);
  const [state, setState] = useState<LoadState>("idle");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [panelTop, setPanelTop] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const pathname = usePathname();

  const fetchTree = useCallback(() => {
    setState("loading");
    loadCategoryTree()
      .then((data) => {
        setTree(data);
        setState("ready");
      })
      .catch(() => setState("error"));
  }, []);

  const activeRoot = tree.find((root) => root.uuid === active) ?? tree[0];

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  const toggle = () => {
    if (!open) {
      const nav = rootRef.current?.closest("nav");
      const anchors = [
        buttonRef.current,
        nav?.querySelector<HTMLElement>(".navSearch"),
      ];
      const bottom = Math.max(
        0,
        ...anchors.map((el) => el?.getBoundingClientRect().bottom ?? 0)
      );
      setPanelTop(Math.round(bottom + 8));
      if (state === "idle" || state === "error") fetchTree();
    }
    setOpen((value) => !value);
  };

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, close]);

  return (
    <div className="catMenu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="catMenuBtn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span className="catMenuIcon" aria-hidden="true">
          <i className={`bi ${open ? "bi-x-lg" : "bi-grid-3x3-gap-fill"}`} />
        </span>
        <span className="catMenuTitle">Categorías</span>
      </button>

      <div
        id={panelId}
        className="catMenuPanel"
        hidden={!open}
        style={{ top: panelTop }}
      >
        <div className="catMenuPanelInner">
          <div className="catMenuPanelHeader">
            <p className="catMenuPanelTitle">Categorías</p>
            <Link href={CATEGORIES_INDEX_PATH} className="catMenuAll">
              Ver todas <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          {state === "loading" ? (
            <p className="catMenuStatus" role="status">
              Cargando categorías…
            </p>
          ) : null}

          {state === "error" ? (
            <p className="catMenuStatus" role="alert">
              No pudimos cargar las categorías.{" "}
              <button type="button" className="catMenuRetry" onClick={fetchTree}>
                Reintentar
              </button>
            </p>
          ) : null}

          {state === "ready" && tree.length === 0 ? (
            <p className="catMenuStatus">No hay categorías disponibles.</p>
          ) : null}

          {activeRoot ? (
            <div className="catMenuDesktop">
              <ul className="catMenuRail" aria-label="Secciones">
                {tree.map((root) => {
                  const theme = resolveCategoryTheme(root.segment);
                  const isActive = root.uuid === activeRoot.uuid;
                  return (
                    <li key={root.uuid}>
                      <Link
                        href={buildCategoriasHref(root.slug)}
                        className={`catMenuRailItem${isActive ? " isActive" : ""}`}
                        style={{ ["--cat-accent" as string]: theme.headerBgColor }}
                        aria-current={isActive ? "true" : undefined}
                        onMouseEnter={() => setActive(root.uuid)}
                        onFocus={() => setActive(root.uuid)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={theme.headerIcon} alt="" className="catMenuRailImage" />
                        <span className="catMenuRailName">{root.name}</span>
                        <span className="catMenuCount">{root.productCount}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="catMenuPane">
                <div className="catMenuPaneHeader">
                  <p className="catMenuPaneTitle">
                    {activeRoot.name}
                    <span>
                      {activeRoot.productCount} producto
                      {activeRoot.productCount === 1 ? "" : "s"}
                    </span>
                  </p>
                  <Link
                    href={buildCategoriasHref(activeRoot.slug)}
                    className="catMenuAll"
                  >
                    Ver todo {activeRoot.name}{" "}
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                </div>

                <ul
                  className="catMenuColumns"
                  aria-label={`Categorías de ${activeRoot.name}`}
                >
                  {activeRoot.children.map((category) => {
                    const subs = category.children ?? [];
                    const visibleSubs = subs.slice(0, MAX_SUBCATEGORIES);
                    return (
                      <li key={category.uuid} className="catMenuGroup">
                        <Link
                          href={buildCategoriasHref(category.slug)}
                          className="catMenuGroupLink"
                        >
                          {category.name}
                          <span className="catMenuCount">
                            {category.productCount}
                          </span>
                        </Link>
                        {visibleSubs.length > 0 ? (
                          <ul className="catMenuSubList">
                            {visibleSubs.map((sub) => (
                              <li key={sub.uuid}>
                                <Link href={buildCategoriasHref(sub.slug)}>
                                  {sub.name}
                                </Link>
                              </li>
                            ))}
                            {subs.length > visibleSubs.length ? (
                              <li>
                                <Link
                                  href={buildCategoriasHref(category.slug)}
                                  className="catMenuSubMore"
                                >
                                  Ver {subs.length - visibleSubs.length} más
                                </Link>
                              </li>
                            ) : null}
                          </ul>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : null}

          {tree.length > 0 ? (
            <ul className="catMenuRoots">
              {tree.map((root) => {
                const isExpanded = expanded === root.uuid;
                const listId = `${panelId}-${root.slug}`;
                return (
                  <li
                    key={root.uuid}
                    className={`catMenuRoot${isExpanded ? " isExpanded" : ""}`}
                  >
                    <div className="catMenuRootHeader">
                      <Link
                        href={buildCategoriasHref(root.slug)}
                        className="catMenuRootLink"
                      >
                        {root.name}
                        <span className="catMenuCount">{root.productCount}</span>
                      </Link>
                      {root.children.length > 0 ? (
                        <button
                          type="button"
                          className="catMenuToggle"
                          aria-expanded={isExpanded}
                          aria-controls={listId}
                          aria-label={`${isExpanded ? "Ocultar" : "Mostrar"} categorías de ${root.name}`}
                          onClick={() =>
                            setExpanded(isExpanded ? null : root.uuid)
                          }
                        >
                          <i className="bi bi-chevron-down" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>

                    {root.children.length > 0 ? (
                      <ul id={listId} className="catMenuList">
                        {root.children.map((category) => (
                          <li key={category.uuid}>
                            <Link
                              href={buildCategoriasHref(category.slug)}
                              className="catMenuLink"
                            >
                              {category.name}
                              <span className="catMenuCount">
                                {category.productCount}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
