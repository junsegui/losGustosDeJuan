import { useState, useEffect } from "react";
import styled from "styled-components";
import { useLocation } from "react-router-dom";
import { Menu, Search, X } from "lucide-react";
import BusquedaGlobal from "./BusquedaGlobal";

const ROUTE_LABELS = {
  "/": "Resumen",
  "/insumos": "Insumos",
  "/sub-recetas": "Sub-recetas",
  "/recetas": "Recetas",
  "/carta": "Carta",
  "/chacinados": "Chacinados",
  "/ferias": "Eventos",
  "/gastos": "Gastos",
  "/reportes": "Reportes",
  "/analisis-lugar": "Análisis por lugar",
};

const Bar = styled.header`
  height: 52px;
  background: ${(p) => p.theme.colors.surface};
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 100;
  flex-shrink: 0;
`;

const HamburgerBtn = styled.button`
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  color: ${(p) => p.theme.colors.textMuted};
  padding: 6px;
  border-radius: ${(p) => p.theme.radii.sm};
  line-height: 0;

  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
    color: ${(p) => p.theme.colors.text};
  }

  svg {
    width: 20px;
    height: 20px;
  }

  @media (max-width: 900px) {
    display: flex;
    align-items: center;
  }
`;

const Breadcrumb = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;

  @media (max-width: 900px) {
    display: none;
  }
`;

const Crumb = styled.span`
  font-size: 13px;
  color: ${(p) => p.theme.colors.textMuted};
`;

const CrumbCurrent = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${(p) => p.theme.colors.text};
`;

const SearchWrap = styled.div`
  flex: 1;
  max-width: 340px;

  @media (max-width: 640px) {
    display: none;
  }
`;

const Spacer = styled.div`
  flex: 1;

  @media (max-width: 640px) {
    display: none;
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
`;

const IconBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.textMuted};
  cursor: pointer;
  transition: background 0.12s, color 0.12s;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
    color: ${(p) => p.theme.colors.text};
  }
`;

const MobileSearchBtn = styled(IconBtn)`
  display: none;

  @media (max-width: 640px) {
    display: flex;
  }
`;

const MobileSearchOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(26, 18, 8, 0.45);
  z-index: 1050;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 64px 14px 14px;
`;

const MobileSearchPanel = styled.div`
  width: 100%;
  max-width: 460px;
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  box-shadow: ${(p) => p.theme.shadows.lg};
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

function TopBar({ onOpenMenu, onOpenCalc }) {
  const { pathname } = useLocation();
  const label = ROUTE_LABELS[pathname] ?? "Manager";
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    if (!mobileSearchOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileSearchOpen]);

  return (
    <>
    <Bar>
      <HamburgerBtn onClick={onOpenMenu} aria-label="Abrir menú">
        <Menu aria-hidden="true" />
      </HamburgerBtn>

      <Breadcrumb>
        <Crumb>Manager</Crumb>
        <Crumb>/</Crumb>
        <CrumbCurrent>{label}</CrumbCurrent>
      </Breadcrumb>

      <Spacer />

      <SearchWrap>
        <BusquedaGlobal />
      </SearchWrap>

      <Actions>
        <MobileSearchBtn
          type="button"
          title="Buscar"
          aria-label="Abrir buscador"
          onClick={() => setMobileSearchOpen(true)}
        >
          <Search aria-hidden="true" />
        </MobileSearchBtn>
      </Actions>
    </Bar>

    {mobileSearchOpen && (
      <MobileSearchOverlay onClick={() => setMobileSearchOpen(false)}>
        <MobileSearchPanel
          role="dialog"
          aria-modal="true"
          aria-label="Buscador global"
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ flex: 1 }}>
            <BusquedaGlobal
              autoFocus
              onSelect={() => setMobileSearchOpen(false)}
            />
          </div>
          <IconBtn
            type="button"
            aria-label="Cerrar buscador"
            onClick={() => setMobileSearchOpen(false)}
          >
            <X aria-hidden="true" />
          </IconBtn>
        </MobileSearchPanel>
      </MobileSearchOverlay>
    )}
    </>
  );
}

export default TopBar;
