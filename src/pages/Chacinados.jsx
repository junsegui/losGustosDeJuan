import { useState, useMemo, useRef, useEffect } from "react";
import styled from "styled-components";
import {
  Printer,
  Plus,
  Trash2,
  RotateCcw,
  Scale,
  Beef,
  Sparkles,
  Lock,
  Unlock,
  Save,
  Copy,
  Bookmark,
  AlertTriangle,
  ChefHat,
  Check,
  ArrowLeft,
} from "lucide-react";
import { CHACINADOS, calcularChacinado } from "../data/chacinados";
import { supabase } from "../lib/supabase";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/ConfirmDialog";
import ErrorBanner from "../components/ErrorBanner";

// ─── Format helpers ───────────────────────────────────────────────────────────

function fmtG(gramos) {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: gramos > 0 && gramos < 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(gramos || 0);
}

function fmtKg(gramos) {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((gramos || 0) / 1000);
}

function fmtPct(pct) {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(pct || 0);
}

function roundNum(n, dec = 2) {
  const f = 10 ** dec;
  return Math.round((Number(n) || 0) * f) / f;
}

function parseNum(v) {
  const n = parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

let nextId = 100;
function uid() {
  return `row-${nextId++}`;
}

// Estado inicial simple y editable (tipo chorizo clásico)
const CARNES_INICIALES = [
  { id: "c1", nombre: "Carne de cerdo", gramos: 4000 },
  { id: "c2", nombre: "Tocino / panceta", gramos: 1000 },
];

const CONDIMENTOS_INICIALES = [
  { id: "k1", nombre: "Sal fina", pct: 2.2 },
  { id: "k2", nombre: "Sal de cura", pct: 0.3 },
  { id: "k3", nombre: "Pimienta negra", pct: 0.3 },
  { id: "k4", nombre: "Pimentón", pct: 1.0 },
  { id: "k5", nombre: "Ajo", pct: 0.5 },
  { id: "k6", nombre: "Vino blanco / agua helada", pct: 5.0 },
];

const STORAGE_KEY = "lgdj_chacinados_recetas_v1";

const CARNES_SUGERIDAS = [
  "Carne de cerdo",
  "Bondiola",
  "Panceta",
  "Tocino",
  "Tocino / panceta",
  "Carne de vaca",
  "Ojo de bife / peceto",
  "Pulpa de jamón",
  "Cuero cocido y emulsionado",
  "Lengua o jamón curado",
  "Grasa de cerdo",
];

const CONDIMENTOS_SUGERIDOS = (() => {
  const set = new Set([
    "Sal fina",
    "Sal de cura",
    "Pimienta negra",
    "Pimienta blanca",
    "Pimentón dulce",
    "Pimentón picante",
    "Ajo",
    "Ajo deshidratado",
    "Vino blanco",
    "Agua helada",
    "Fosfatos",
    "Antioxidante",
    "Ligante",
    "Gelificante",
    "Carragenina",
    "Azúcar",
    "Dextrosa",
    "Starter",
    "Humo líquido",
    "Nuez moscada",
    "Coriandro",
    "Orégano",
    "Comino",
    "Clavo",
    "Canela",
    "Jerez",
    "Oporto",
  ]);
  CHACINADOS.forEach((r) => {
    r.grupos.forEach((g) => {
      g.items.forEach((it) => {
        if (!/tocino|panceta|carne|vaca|lengua/i.test(it.nombre)) {
          set.add(it.nombre);
        }
      });
    });
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
})();

const RECETAS_SEED = [
  {
    id: "seed-chorizo-clasico",
    titulo: "Chorizo clásico",
    carnes: CARNES_INICIALES,
    condimentos: CONDIMENTOS_INICIALES,
    mermaPct: 0,
  },
];

function leerRecetasGuardadas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return RECETAS_SEED;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : RECETAS_SEED;
  } catch {
    return RECETAS_SEED;
  }
}

function guardarRecetasStorage(lista) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  } catch {
    // Si el almacenamiento no está disponible, seguimos funcionando en memoria
  }
}

function clonarFilas(rows) {
  return rows.map((r) => ({ ...r, id: uid() }));
}

function cargarPlantillaDesdeData(receta) {
  const calc = calcularChacinado(receta, receta.defaultBaseG);
  const carnes = [
    { id: uid(), nombre: receta.baseLabel, gramos: roundNum(receta.defaultBaseG, 1) },
  ];
  const condimentos = [];

  calc.grupos.forEach((g) => {
    if (g.esOpcional || g.esSubBloque) return;
    g.items.forEach((it) => {
      const esCarne =
        g.titulo.toLowerCase().includes("carne") ||
        g.titulo.toLowerCase().includes("grasa") ||
        /tocino|panceta|lengua|carne|vaca|cerdo/i.test(it.nombre);
      if (esCarne && it.base !== "carnes") {
        carnes.push({
          id: uid(),
          nombre: it.nombre,
          gramos: roundNum(it.gramos, 1),
        });
      } else {
        condimentos.push({
          id: uid(),
          nombre: it.nombre,
          pct: null, // se recalcula abajo sobre el total de carnes real
          _gramosTemp: it.gramos,
        });
      }
    });
  });

  const totalCarnes = carnes.reduce((s, c) => s + c.gramos, 0) || 1;
  const condimentosNorm = condimentos.map((k) => ({
    id: k.id,
    nombre: k.nombre,
    pct: roundNum((k._gramosTemp / totalCarnes) * 100, 2),
  }));

  return {
    titulo: receta.nombre,
    carnes,
    condimentos: condimentosNorm,
    mermaPct: receta.mermaPct || 0,
  };
}

// ─── Styled Components ────────────────────────────────────────────────────────

const PageWrap = styled.div`
  max-width: 1040px;

  @media print {
    max-width: 100%;
  }
`;

const PageHead = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;

  @media print {
    margin-bottom: 12px;
  }
`;

const PageTitle = styled.h1`
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 28px;
  color: ${(p) => p.theme.colors.text};
  margin: 0 0 4px;
  line-height: 1.15;
`;

const PageSub = styled.p`
  font-size: 14px;
  color: ${(p) => p.theme.colors.textMuted};
`;

const HeadActions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;

  @media print {
    display: none;
  }
`;

const SelectTpl = styled.select`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  padding: 9px 12px;
  cursor: pointer;
  outline: none;

  &:focus {
    border-color: ${(p) => p.theme.colors.primary};
  }
`;

const BtnSecondary = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
    border-color: ${(p) => p.theme.colors.borderStrong};
  }
`;

const BtnPrimary = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: none;
  background: ${(p) => p.theme.colors.primary};
  color: #fff;
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.12s;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover {
    background: ${(p) => p.theme.colors.primaryHover};
  }
`;

const SavedBar = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  padding: 12px 16px;
  margin-bottom: 16px;

  @media print {
    display: none;
  }
`;

const SavedHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  flex-wrap: wrap;
`;

const SavedLabel = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(p) => p.theme.colors.textMuted};

  svg {
    width: 14px;
    height: 14px;
    color: ${(p) => p.theme.colors.primary};
  }
`;

const SavedChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const SavedChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 99px;
  border: 1.5px solid
    ${(p) => (p.$active ? p.theme.colors.primary : p.theme.colors.border)};
  background: ${(p) =>
    p.$active ? p.theme.colors.primaryLight : p.theme.colors.surfaceAlt};
  color: ${(p) =>
    p.$active ? p.theme.colors.primaryHover : p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  font-weight: ${(p) => (p.$active ? "600" : "500")};
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s;

  &:hover {
    border-color: ${(p) => p.theme.colors.primary};
    background: ${(p) => p.theme.colors.primaryLight};
  }
`;

const NewChip = styled(SavedChip)`
  border-style: dashed;
  background: transparent;
  color: ${(p) => p.theme.colors.textMuted};

  svg {
    width: 14px;
    height: 14px;
  }

  &:hover {
    color: ${(p) => p.theme.colors.primaryHover};
  }
`;

const ActionBar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid ${(p) => p.theme.colors.border};

  @media print {
    display: none;
  }
`;

// ─── Resumen superior ─────────────────────────────────────────────────────────

const SummaryCard = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  box-shadow: ${(p) => p.theme.shadows.sm};
  padding: 18px 20px;
  margin-bottom: 18px;
`;

const TopMetaRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
`;

const NameInput = styled.input`
  flex: 1;
  min-width: 220px;
  background: ${(p) => p.theme.colors.background};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 22px;
  padding: 6px 12px;
  outline: none;

  &:focus {
    border-color: ${(p) => p.theme.colors.primary};
    box-shadow: 0 0 0 3px ${(p) => p.theme.colors.primaryLight};
  }

  &::placeholder {
    color: ${(p) => p.theme.colors.textLight};
    font-family: ${(p) => p.theme.fonts.sans};
    font-size: 16px;
  }

  @media print {
    border: none;
    padding: 0;
    background: transparent;
  }
`;

const ScaleControls = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;

  @media print {
    display: none;
  }
`;

const ScaleBtn = styled.button`
  padding: 7px 11px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surfaceAlt};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: ${(p) => p.theme.colors.primaryLight};
    border-color: ${(p) => p.theme.colors.primary}66;
    color: ${(p) => p.theme.colors.primaryHover};
  }
`;

const UnitToggle = styled.div`
  display: inline-flex;
  background: ${(p) => p.theme.colors.surfaceAlt};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  padding: 2px;
  gap: 2px;
`;

const UnitBtn = styled.button`
  padding: 5px 11px;
  border-radius: 4px;
  border: none;
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  background: ${(p) => (p.$active ? p.theme.colors.surface : "transparent")};
  color: ${(p) =>
    p.$active ? p.theme.colors.primaryHover : p.theme.colors.textMuted};
  box-shadow: ${(p) => (p.$active ? p.theme.shadows.sm : "none")};
`;

const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;

  @media (max-width: 780px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 460px) {
    grid-template-columns: 1fr;
  }
`;

const KpiBox = styled.div`
  background: ${(p) =>
    p.$prominent ? p.theme.colors.primaryLight : p.theme.colors.surfaceAlt};
  border: 1px solid
    ${(p) =>
      p.$prominent ? `${p.theme.colors.primary}44` : p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  padding: 12px 14px;
`;

const KpiLabel = styled.div`
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(p) => p.theme.colors.textMuted};
  margin-bottom: 4px;
`;

const KpiVal = styled.div`
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 24px;
  line-height: 1.1;
  color: ${(p) =>
    p.$prominent ? p.theme.colors.primaryHover : p.theme.colors.text};
`;

const KpiSub = styled.div`
  font-family: ${(p) => p.theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 11.5px;
  color: ${(p) => p.theme.colors.textMuted};
  margin-top: 2px;
`;

const MermaInputWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
`;

const SmallNumInput = styled.input`
  width: 68px;
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.mono};
  font-size: 14px;
  padding: 3px 6px;
  text-align: right;
  outline: none;

  &:focus {
    border-color: ${(p) => p.theme.colors.primary};
  }
`;

// ─── Tablas editables ─────────────────────────────────────────────────────────

const Card = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  box-shadow: ${(p) => p.theme.shadows.sm};
  margin-bottom: 18px;
  overflow: hidden;
  break-inside: avoid;
`;

const CardHead = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 13px 18px;
  background: ${(p) => p.theme.colors.surfaceAlt};
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  flex-wrap: wrap;
`;

const CardTitle = styled.h2`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(p) => p.theme.colors.text};
  margin: 0;

  svg {
    width: 15px;
    height: 15px;
    color: ${(p) => p.theme.colors.primary};
  }
`;

const CardHelp = styled.span`
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.textMuted};
`;

const ModeToggle = styled.div`
  display: inline-flex;
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  padding: 2px;
  gap: 2px;

  @media print {
    display: none;
  }
`;

const ModeBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 4px;
  border: none;
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  background: ${(p) =>
    p.$active ? p.theme.colors.primaryLight : "transparent"};
  color: ${(p) =>
    p.$active ? p.theme.colors.primaryHover : p.theme.colors.textMuted};
  transition: background 0.12s, color 0.12s;

  svg {
    width: 13px;
    height: 13px;
  }
`;

const CardHelpBar = styled.div`
  padding: 8px 18px;
  background: ${(p) => p.theme.colors.background};
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.textMuted};

  @media print {
    display: none;
  }
`;

const TableScroll = styled.div`
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

const RowBase = styled.div`
  display: grid;
  grid-template-columns: 1fr 140px 120px 40px;
  gap: 10px;
  align-items: center;
  padding: 10px 18px;
  min-width: 520px;
  border-bottom: 1px solid ${(p) => p.theme.colors.border};

  &:last-child {
    border-bottom: none;
  }

  @media print {
    grid-template-columns: 1fr 130px 100px;
    min-width: 0;
  }
`;

const RowHead = styled(RowBase)`
  padding-top: 8px;
  padding-bottom: 8px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(p) => p.theme.colors.textMuted};
  background: ${(p) => p.theme.colors.background};
`;

const CellInput = styled.input`
  width: 100%;
  background: ${(p) => (p.$ghost ? "transparent" : p.theme.colors.background)};
  border: 1px solid ${(p) => (p.$ghost ? "transparent" : p.theme.colors.border)};
  border-radius: ${(p) => p.theme.radii.sm};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) =>
    p.$mono ? p.theme.fonts.mono : p.theme.fonts.sans};
  font-variant-numeric: ${(p) => (p.$mono ? "tabular-nums" : "normal")};
  font-size: 15px;
  font-weight: ${(p) => (p.$bold ? "600" : "400")};
  text-align: ${(p) => (p.$right ? "right" : "left")};
  padding: 8px 10px;
  outline: none;
  transition: border-color 0.12s, box-shadow 0.12s, background 0.12s;

  &:hover {
    border-color: ${(p) => (p.$ghost ? p.theme.colors.border : p.theme.colors.borderStrong)};
    background: ${(p) => (p.$ghost ? p.theme.colors.background : p.theme.colors.surface)};
  }

  &:focus {
    border-color: ${(p) => p.theme.colors.primary};
    box-shadow: 0 0 0 2px ${(p) => p.theme.colors.primaryLight};
    background: ${(p) => p.theme.colors.surface};
  }

  @media print {
    border: none;
    background: transparent;
    padding: 2px 0;
  }
`;

const InputWithSuffix = styled.div`
  position: relative;
  display: flex;
  align-items: center;

  input {
    padding-right: 28px;
  }
`;

const Suffix = styled.span`
  position: absolute;
  right: 10px;
  font-family: ${(p) => p.theme.fonts.mono};
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.textMuted};
  pointer-events: none;
`;

const PctBadge = styled.div`
  font-family: ${(p) => p.theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 14px;
  font-weight: 500;
  color: ${(p) => p.theme.colors.textMuted};
  text-align: right;
  padding-right: 6px;
`;

const DelBtn = styled.button`
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: ${(p) => p.theme.radii.sm};
  background: transparent;
  color: ${(p) => p.theme.colors.textMuted};
  cursor: pointer;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background: ${(p) => p.theme.colors.dangerLight};
    color: ${(p) => p.theme.colors.danger};
  }

  @media print {
    display: none;
  }
`;

const CardFooter = styled.div`
  padding: 10px 18px;
  background: ${(p) => p.theme.colors.background};
  border-top: 1px solid ${(p) => p.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;

  @media print {
    display: none;
  }
`;

const AddRowBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1.5px dashed ${(p) => p.theme.colors.borderStrong};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.12s, color 0.12s, background 0.12s;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover {
    border-color: ${(p) => p.theme.colors.primary};
    color: ${(p) => p.theme.colors.primaryHover};
    background: ${(p) => p.theme.colors.primaryLight};
  }
`;

const EmptyMsg = styled.div`
  padding: 20px 18px;
  font-size: 13.5px;
  color: ${(p) => p.theme.colors.textMuted};
  text-align: center;
`;

const SafetyAlert = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: ${(p) => p.theme.colors.warningLight};
  border: 1px solid ${(p) => p.theme.colors.warning}55;
  border-radius: ${(p) => p.theme.radii.md};
  padding: 12px 16px;
  margin-bottom: 16px;
  font-size: 13.5px;
  color: ${(p) => p.theme.colors.text};

  svg {
    width: 18px;
    height: 18px;
    color: ${(p) => p.theme.colors.warning};
    flex-shrink: 0;
    margin-top: 1px;
  }
`;

// ─── Barra visual de proporción de carnes ─────────────────────────────────────

const RATIO_COLORS = [
  "#EA580C",
  "#334155",
  "#16A34A",
  "#2563EB",
  "#D97706",
  "#64748B",
];

const RatioWrap = styled.div`
  padding: 12px 18px 14px;
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
`;

const RatioBar = styled.div`
  display: flex;
  height: 10px;
  border-radius: 99px;
  overflow: hidden;
  background: ${(p) => p.theme.colors.surfaceAlt};
  gap: 2px;
`;

const RatioSeg = styled.div`
  height: 100%;
  width: ${(p) => p.$pct}%;
  background: ${(p) => p.$color};
  transition: width 0.2s ease;
`;

const RatioLegend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
`;

const RatioLegendItem = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.textMuted};

  strong {
    color: ${(p) => p.theme.colors.text};
    font-family: ${(p) => p.theme.fonts.mono};
    font-weight: 500;
  }
`;

const RatioDot = styled.span`
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: ${(p) => p.$color};
  flex-shrink: 0;
`;

// ─── Escalado por peso objetivo ───────────────────────────────────────────────

const TargetScaleWrap = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding-left: 8px;
  margin-left: 2px;
  border-left: 1px solid ${(p) => p.theme.colors.border};

  @media (max-width: 560px) {
    border-left: none;
    padding-left: 0;
    margin-left: 0;
  }
`;

const TargetInput = styled.input`
  width: 72px;
  background: ${(p) => p.theme.colors.background};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.mono};
  font-size: 13.5px;
  padding: 6px 8px;
  text-align: right;
  outline: none;

  &:focus {
    border-color: ${(p) => p.theme.colors.primary};
  }
`;

// ─── Modo Cocina (Prep Sheet) ─────────────────────────────────────────────────

const KitchenWrap = styled.div`
  max-width: 780px;
`;

const KitchenHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 18px;
`;

const KitchenTitle = styled.h1`
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 32px;
  font-weight: 700;
  color: ${(p) => p.theme.colors.text};
  margin: 0;
  line-height: 1.15;
`;

const KitchenMeta = styled.div`
  font-size: 15px;
  color: ${(p) => p.theme.colors.textMuted};
  margin-top: 4px;
`;

const KitchenCard = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  box-shadow: ${(p) => p.theme.shadows.sm};
  overflow: hidden;
  margin-bottom: 18px;
`;

const KitchenSectionHead = styled.div`
  padding: 14px 22px;
  background: ${(p) => p.theme.colors.surfaceAlt};
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${(p) => p.theme.colors.textMuted};
`;

const KitchenRow = styled.button`
  width: 100%;
  display: grid;
  grid-template-columns: 34px 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 18px 22px;
  border: none;
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => (p.$done ? p.theme.colors.background : p.theme.colors.surface)};
  text-align: left;
  cursor: pointer;
  transition: background 0.12s;
  font-family: ${(p) => p.theme.fonts.sans};

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
`;

const CheckBox = styled.span`
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 2px solid
    ${(p) => (p.$done ? p.theme.colors.success : p.theme.colors.borderStrong)};
  background: ${(p) => (p.$done ? p.theme.colors.success : p.theme.colors.surface)};
  color: #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
`;

const KitchenIngName = styled.span`
  font-size: 20px;
  font-weight: 500;
  color: ${(p) => (p.$done ? p.theme.colors.textLight : p.theme.colors.text)};
  text-decoration: ${(p) => (p.$done ? "line-through" : "none")};
`;

const KitchenAmount = styled.span`
  font-family: ${(p) => p.theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 22px;
  font-weight: 600;
  color: ${(p) => (p.$done ? p.theme.colors.textLight : p.theme.colors.primary)};
  white-space: nowrap;
  text-align: right;
`;

const KitchenSubAmt = styled.span`
  display: block;
  font-size: 12.5px;
  font-weight: 400;
  color: ${(p) => p.theme.colors.textMuted};
`;

// ─── Component ────────────────────────────────────────────────────────────────

function Chacinados() {
  const toast = useToast();
  const confirm = useConfirm();
  const [recetasGuardadas, setRecetasGuardadas] = useState([]);
  const [recetaActivaId, setRecetaActivaId] = useState(null);
  const [titulo, setTitulo] = useState("Chorizo clásico");
  const [unidadCarnes, setUnidadCarnes] = useState("g"); // "g" | "kg"
  const [carnes, setCarnes] = useState(() => clonarFilas(CARNES_INICIALES));
  const [condimentos, setCondimentos] = useState(() => clonarFilas(CONDIMENTOS_INICIALES));
  const [mermaPct, setMermaPct] = useState(0);
  const [tplValue, setTplValue] = useState("");
  const [mantenerProporcion, setMantenerProporcion] = useState(true);
  const [insumosNombres, setInsumosNombres] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [errorDb, setErrorDb] = useState(null);
  const [modoCocina, setModoCocina] = useState(false);
  const [checksCocina, setChecksCocina] = useState({});
  const [pesoObjetivo, setPesoObjetivo] = useState("");
  const ratioSnapRef = useRef(null);

  function mapRow(r) {
    return {
      id: r.id,
      titulo: r.titulo,
      carnes: Array.isArray(r.carnes) ? r.carnes : [],
      condimentos: Array.isArray(r.condimentos) ? r.condimentos : [],
      mermaPct: parseNum(r.merma_pct),
    };
  }

  async function cargarDesdeDb(seleccionarPrimera = false) {
    setErrorDb(null);
    const [{ data: recs, error: eRec }, { data: ins }] = await Promise.all([
      supabase.from("chacinados").select("*").order("created_at", { ascending: true }),
      supabase.from("insumos").select("nombre").order("nombre"),
    ]);

    if (ins) {
      setInsumosNombres(ins.map((i) => i.nombre).filter(Boolean));
    }

    if (eRec) {
      setErrorDb("No se pudieron cargar tus recetas guardadas desde Supabase.");
      // Fallback silencioso a caché local si existiera
      const local = leerRecetasGuardadas();
      setRecetasGuardadas(local);
      if (seleccionarPrimera && local[0]) {
        setRecetaActivaId(local[0].id);
        setTitulo(local[0].titulo);
        setCarnes(clonarFilas(local[0].carnes));
        setCondimentos(clonarFilas(local[0].condimentos));
        setMermaPct(local[0].mermaPct || 0);
      }
      return;
    }

    const lista = (recs || []).map(mapRow);
    setRecetasGuardadas(lista);
    guardarRecetasStorage(lista);

    if (seleccionarPrimera && lista[0]) {
      setRecetaActivaId(lista[0].id);
      setTitulo(lista[0].titulo);
      setCarnes(clonarFilas(lista[0].carnes));
      setCondimentos(clonarFilas(lista[0].condimentos));
      setMermaPct(lista[0].mermaPct || 0);
    }
  }

  // Cargar recetas guardadas e insumos desde Supabase
  useEffect(() => {
    cargarDesdeDb(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sugerenciasCarnes = useMemo(() => {
    const set = new Set([...CARNES_SUGERIDAS, ...insumosNombres]);
    return Array.from(set);
  }, [insumosNombres]);

  const sugerenciasCondimentos = useMemo(() => {
    const set = new Set([...CONDIMENTOS_SUGERIDOS, ...insumosNombres]);
    return Array.from(set);
  }, [insumosNombres]);

  const recetaActiva = recetasGuardadas.find((r) => r.id === recetaActivaId) || null;

  const totalCarnesG = useMemo(
    () => carnes.reduce((s, c) => s + (parseNum(c.gramos) || 0), 0),
    [carnes],
  );

  const totalCondimentosG = useMemo(
    () =>
      condimentos.reduce(
        (s, k) => s + totalCarnesG * ((parseNum(k.pct) || 0) / 100),
        0,
      ),
    [condimentos, totalCarnesG],
  );

  const totalMezclaG = totalCarnesG + totalCondimentosG;
  const mermaValida = Math.min(Math.max(parseNum(mermaPct), 0), 99);
  const pesoFinalG = totalMezclaG * (1 - mermaValida / 100);

  // Alerta de seguridad alimentaria para sal de cura / nitritos
  const alertasSalCura = condimentos.filter((k) => {
    const esCura = /sal de cura|nitrito|nitrato/i.test(k.nombre || "");
    return esCura && parseNum(k.pct) > 0.4;
  });

  // ── Carnes handlers ────────────────────────────────────────────────────────

  function updateCarneNombre(id, nombre) {
    setCarnes((prev) => prev.map((c) => (c.id === id ? { ...c, nombre } : c)));
  }

  function iniciarEdicionCarne(id) {
    ratioSnapRef.current = {
      id,
      rows: carnes.map((c) => ({ id: c.id, gramos: parseNum(c.gramos) })),
    };
  }

  function updateCarnePeso(id, valor) {
    const num = parseNum(valor);
    const nuevosGramos = unidadCarnes === "kg" ? num * 1000 : num;

    setCarnes((prev) => {
      if (!mantenerProporcion) {
        return prev.map((c) => (c.id === id ? { ...c, gramos: nuevosGramos } : c));
      }

      const snap = ratioSnapRef.current;
      const snapActual = snap && snap.id === id
        ? snap.rows.find((r) => r.id === id)
        : prev.find((c) => c.id === id);
      const baseRef = snapActual ? parseNum(snapActual.gramos) : 0;

      // Si no había valor previo o se vació el campo, solo actualizamos esa fila
      if (baseRef <= 0 || nuevosGramos <= 0) {
        return prev.map((c) => (c.id === id ? { ...c, gramos: nuevosGramos } : c));
      }

      const factor = nuevosGramos / baseRef;
      return prev.map((c) => {
        if (c.id === id) return { ...c, gramos: nuevosGramos };
        const refRow = snap && snap.id === id
          ? snap.rows.find((r) => r.id === c.id)
          : c;
        const refG = refRow ? parseNum(refRow.gramos) : 0;
        return { ...c, gramos: roundNum(refG * factor, 1) };
      });
    });
  }

  function addCarne() {
    setCarnes((prev) => [
      ...prev,
      { id: uid(), nombre: "", gramos: 0 },
    ]);
  }

  function removeCarne(id) {
    setCarnes((prev) => prev.filter((c) => c.id !== id));
  }

  function escalarCarnes(factor) {
    setCarnes((prev) =>
      prev.map((c) => ({ ...c, gramos: roundNum(c.gramos * factor, 1) })),
    );
  }

  function escalarAPesoObjetivo() {
    const target = parseNum(pesoObjetivo);
    if (target <= 0 || totalCarnesG <= 0) return;
    const targetG = unidadCarnes === "kg" ? target * 1000 : target;
    escalarCarnes(targetG / totalCarnesG);
    setPesoObjetivo("");
  }

  function toggleCheck(key) {
    setChecksCocina((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function abrirModoCocina() {
    setChecksCocina({});
    setModoCocina(true);
  }

  // ── Condimentos handlers ───────────────────────────────────────────────────

  function updateCondNombre(id, nombre) {
    setCondimentos((prev) =>
      prev.map((k) => (k.id === id ? { ...k, nombre } : k)),
    );
  }

  function updateCondPct(id, valor) {
    const pct = valor === "" ? "" : parseNum(valor);
    setCondimentos((prev) =>
      prev.map((k) => (k.id === id ? { ...k, pct } : k)),
    );
  }

  function updateCondGramos(id, valor) {
    const g = parseNum(valor);
    const nuevoPct = totalCarnesG > 0 ? roundNum((g / totalCarnesG) * 100, 2) : 0;
    setCondimentos((prev) =>
      prev.map((k) => (k.id === id ? { ...k, pct: nuevoPct } : k)),
    );
  }

  function addCondimento() {
    setCondimentos((prev) => [
      ...prev,
      { id: uid(), nombre: "", pct: 0 },
    ]);
  }

  function removeCondimento(id) {
    setCondimentos((prev) => prev.filter((k) => k.id !== id));
  }

  // ── Recetas guardadas / Plantillas / Limpiar ───────────────────────────────

  function persistir(lista) {
    setRecetasGuardadas(lista);
    guardarRecetasStorage(lista);
  }

  function seleccionarRecetaGuardada(rec) {
    setRecetaActivaId(rec.id);
    setTitulo(rec.titulo);
    setCarnes(clonarFilas(rec.carnes));
    setCondimentos(clonarFilas(rec.condimentos));
    setMermaPct(rec.mermaPct || 0);
  }

  function nuevaReceta() {
    setRecetaActivaId(null);
    setTitulo("");
    setCarnes([{ id: uid(), nombre: "Carne de cerdo", gramos: 1000 }]);
    setCondimentos([{ id: uid(), nombre: "Sal fina", pct: 2.2 }]);
    setMermaPct(0);
  }

  async function guardarReceta(comoNueva = false) {
    const nombre = titulo.trim();
    if (!nombre) {
      toast?.("Ponele un nombre a la receta antes de guardar", "warn");
      return;
    }

    const carnesLimpias = carnes
      .filter((c) => c.nombre.trim())
      .map((c) => ({ nombre: c.nombre.trim(), gramos: parseNum(c.gramos) }));
    const condLimpios = condimentos
      .filter((k) => k.nombre.trim())
      .map((k) => ({ nombre: k.nombre.trim(), pct: parseNum(k.pct) }));

    const payload = {
      titulo: nombre,
      carnes: carnesLimpias,
      condimentos: condLimpios,
      merma_pct: mermaValida,
      updated_at: new Date().toISOString(),
    };

    const esUpdate = recetaActiva && !comoNueva && !String(recetaActiva.id).startsWith("seed-");
    setGuardando(true);

    if (esUpdate) {
      const { data, error } = await supabase
        .from("chacinados")
        .update(payload)
        .eq("id", recetaActiva.id)
        .select()
        .single();
      setGuardando(false);
      if (error) {
        toast?.("No se pudieron guardar los cambios en Supabase", "error");
        return;
      }
      const mapped = mapRow(data);
      const actualizadas = recetasGuardadas.map((r) => (r.id === mapped.id ? mapped : r));
      persistir(actualizadas);
      toast?.(`Receta "${nombre}" actualizada`);
    } else {
      const { data, error } = await supabase
        .from("chacinados")
        .insert(payload)
        .select()
        .single();
      setGuardando(false);
      if (error) {
        toast?.("No se pudo guardar la receta en Supabase", "error");
        return;
      }
      const nueva = mapRow(data);
      persistir([...recetasGuardadas, nueva]);
      setRecetaActivaId(nueva.id);
      toast?.(`Receta "${nombre}" guardada`);
    }
  }

  async function eliminarRecetaActiva() {
    if (!recetaActiva) return;
    const ok = await confirm({
      title: "Eliminar receta",
      message: `¿Seguro que querés eliminar "${recetaActiva.titulo}"?`,
      confirmLabel: "Sí, eliminar",
    });
    if (!ok) return;

    if (!String(recetaActiva.id).startsWith("seed-")) {
      const { error } = await supabase
        .from("chacinados")
        .delete()
        .eq("id", recetaActiva.id);
      if (error) {
        toast?.("No se pudo eliminar la receta", "error");
        return;
      }
    }

    const restantes = recetasGuardadas.filter((r) => r.id !== recetaActiva.id);
    persistir(restantes);
    toast?.("Receta eliminada");
    if (restantes.length > 0) {
      seleccionarRecetaGuardada(restantes[0]);
    } else {
      nuevaReceta();
    }
  }

  function aplicarPlantilla(id) {
    setTplValue(id);
    if (!id) return;
    const rec = CHACINADOS.find((r) => r.id === id);
    if (!rec) return;
    const data = cargarPlantillaDesdeData(rec);
    setRecetaActivaId(null);
    setTitulo(data.titulo);
    setCarnes(data.carnes);
    setCondimentos(data.condimentos);
    setMermaPct(data.mermaPct);
    setTplValue("");
    toast?.(`Plantilla "${data.titulo}" cargada — podés ajustarla y guardarla`);
  }

  function limpiarTodo() {
    nuevaReceta();
  }

  if (modoCocina) {
    const itemsCarnes = carnes.filter((c) => c.nombre.trim() || parseNum(c.gramos) > 0);
    const itemsCond = condimentos.filter((k) => k.nombre.trim() || parseNum(k.pct) > 0);
    const totalItems = itemsCarnes.length + itemsCond.length;
    const hechos =
      itemsCarnes.filter((c) => checksCocina[`c-${c.id}`]).length +
      itemsCond.filter((k) => checksCocina[`k-${k.id}`]).length;

    return (
      <KitchenWrap>
        <KitchenHeader>
          <div>
            <KitchenTitle>{titulo || "Preparación"}</KitchenTitle>
            <KitchenMeta>
              {fmtKg(mermaValida > 0 ? pesoFinalG : totalMezclaG)} kg totales · {hechos} / {totalItems} pesados
            </KitchenMeta>
          </div>
          <HeadActions>
            <BtnSecondary type="button" onClick={() => window.print()}>
              <Printer aria-hidden="true" />
              Imprimir
            </BtnSecondary>
            <BtnPrimary type="button" onClick={() => setModoCocina(false)}>
              <ArrowLeft aria-hidden="true" />
              Volver a editar
            </BtnPrimary>
          </HeadActions>
        </KitchenHeader>

        {alertasSalCura.length > 0 && (
          <SafetyAlert role="alert">
            <AlertTriangle aria-hidden="true" />
            <span>
              <strong>Revisá la sal de cura:</strong>{" "}
              {alertasSalCura
                .map((k) => `${k.nombre} (${fmtPct(parseNum(k.pct))}%)`)
                .join(", ")}{" "}
              está por encima del rango habitual (0,24% – 0,38%).
            </span>
          </SafetyAlert>
        )}

        <KitchenCard>
          <KitchenSectionHead>Carnes y grasas</KitchenSectionHead>
          {itemsCarnes.map((c) => {
            const key = `c-${c.id}`;
            const done = !!checksCocina[key];
            const g = parseNum(c.gramos);
            return (
              <KitchenRow
                key={key}
                type="button"
                $done={done}
                onClick={() => toggleCheck(key)}
                aria-pressed={done}
              >
                <CheckBox $done={done} aria-hidden="true">
                  {done && <Check />}
                </CheckBox>
                <KitchenIngName $done={done}>{c.nombre || "Carne"}</KitchenIngName>
                <KitchenAmount $done={done}>
                  {fmtG(g)} g
                  {g >= 1000 && <KitchenSubAmt>{fmtKg(g)} kg</KitchenSubAmt>}
                </KitchenAmount>
              </KitchenRow>
            );
          })}
        </KitchenCard>

        <KitchenCard>
          <KitchenSectionHead>Condimentos, sales y líquidos</KitchenSectionHead>
          {itemsCond.map((k) => {
            const key = `k-${k.id}`;
            const done = !!checksCocina[key];
            const g = totalCarnesG * (parseNum(k.pct) / 100);
            return (
              <KitchenRow
                key={key}
                type="button"
                $done={done}
                onClick={() => toggleCheck(key)}
                aria-pressed={done}
              >
                <CheckBox $done={done} aria-hidden="true">
                  {done && <Check />}
                </CheckBox>
                <KitchenIngName $done={done}>{k.nombre || "Condimento"}</KitchenIngName>
                <KitchenAmount $done={done}>
                  {fmtG(g)} g
                  {g >= 1000 && <KitchenSubAmt>{fmtKg(g)} kg</KitchenSubAmt>}
                </KitchenAmount>
              </KitchenRow>
            );
          })}
        </KitchenCard>
      </KitchenWrap>
    );
  }

  return (
    <PageWrap>
      <PageHead>
        <div>
          <PageTitle>Chacinados</PageTitle>
          <PageSub>
            Cambiá cualquier cantidad o porcentaje y el resto se ajusta solo.
          </PageSub>
        </div>

        <HeadActions>
          <SelectTpl
            aria-label="Cargar ejemplo de partida"
            value={tplValue}
            onChange={(e) => aplicarPlantilla(e.target.value)}
          >
            <option value="">Cargar ejemplo...</option>
            {CHACINADOS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre}
              </option>
            ))}
          </SelectTpl>

          <BtnSecondary type="button" onClick={limpiarTodo}>
            <RotateCcw aria-hidden="true" />
            Empezar de cero
          </BtnSecondary>

          <BtnSecondary type="button" onClick={abrirModoCocina}>
            <ChefHat aria-hidden="true" />
            Modo cocina
          </BtnSecondary>

          <BtnSecondary type="button" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            Imprimir
          </BtnSecondary>
        </HeadActions>
      </PageHead>

      {errorDb && <ErrorBanner message={errorDb} onRetry={() => cargarDesdeDb(false)} />}

      {/* Recetas guardadas */}
      <SavedBar>
        <SavedHeader>
          <SavedLabel>
            <Bookmark aria-hidden="true" />
            Mis recetas ({recetasGuardadas.length})
          </SavedLabel>
          <span style={{ fontSize: 12, color: "#6B5B4B" }}>
            Sincronizadas en la nube
          </span>
        </SavedHeader>
        <SavedChips>
          {recetasGuardadas.map((rec) => (
            <SavedChip
              key={rec.id}
              type="button"
              $active={rec.id === recetaActivaId}
              onClick={() => seleccionarRecetaGuardada(rec)}
            >
              {rec.titulo}
            </SavedChip>
          ))}
          <NewChip type="button" onClick={nuevaReceta}>
            <Plus aria-hidden="true" />
            Nueva receta
          </NewChip>
        </SavedChips>
      </SavedBar>

      {/* Cabecera de la mezcla + Totales */}
      <SummaryCard>
        <TopMetaRow>
          <NameInput
            aria-label="Nombre de la preparación"
            placeholder="Nombre de la preparación (ej: Chorizo parrilla)"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />

          <ScaleControls>
            <ScaleBtn type="button" onClick={() => escalarCarnes(0.5)} title="Hacer la mitad">
              ÷2
            </ScaleBtn>
            <ScaleBtn type="button" onClick={() => escalarCarnes(2)} title="Hacer el doble">
              ×2
            </ScaleBtn>
            <UnitToggle role="group" aria-label="Unidad para cargar carnes">
              <UnitBtn
                type="button"
                $active={unidadCarnes === "g"}
                onClick={() => setUnidadCarnes("g")}
              >
                g
              </UnitBtn>
              <UnitBtn
                type="button"
                $active={unidadCarnes === "kg"}
                onClick={() => setUnidadCarnes("kg")}
              >
                kg
              </UnitBtn>
            </UnitToggle>
            <TargetScaleWrap>
              <TargetInput
                type="number"
                inputMode="decimal"
                min="0"
                placeholder={unidadCarnes === "kg" ? "Ej: 10" : "Ej: 5000"}
                aria-label={`Escalar total de carnes a ${unidadCarnes}`}
                value={pesoObjetivo}
                onChange={(e) => setPesoObjetivo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") escalarAPesoObjetivo();
                }}
              />
              <ScaleBtn type="button" onClick={escalarAPesoObjetivo} title="Escalar todo el lote a ese total de carne">
                Ir a {unidadCarnes}
              </ScaleBtn>
            </TargetScaleWrap>
          </ScaleControls>
        </TopMetaRow>

        <KpiGrid>
          <KpiBox>
            <KpiLabel>Total carnes</KpiLabel>
            <KpiVal>{fmtG(totalCarnesG)} g</KpiVal>
            <KpiSub>{fmtKg(totalCarnesG)} kg</KpiSub>
          </KpiBox>

          <KpiBox>
            <KpiLabel>Total condimentos</KpiLabel>
            <KpiVal>{fmtG(totalCondimentosG)} g</KpiVal>
            <KpiSub>
              {totalCarnesG > 0
                ? `${fmtPct((totalCondimentosG / totalCarnesG) * 100)}% sobre carnes`
                : "—"}
            </KpiSub>
          </KpiBox>

          <KpiBox $prominent>
            <KpiLabel>
              {mermaValida > 0 ? `Peso final (−${mermaValida}%)` : "Peso total mezcla"}
            </KpiLabel>
            <KpiVal $prominent>{fmtG(mermaValida > 0 ? pesoFinalG : totalMezclaG)} g</KpiVal>
            <KpiSub>{fmtKg(mermaValida > 0 ? pesoFinalG : totalMezclaG)} kg</KpiSub>
          </KpiBox>

          <KpiBox>
            <KpiLabel>Merma secado</KpiLabel>
            <MermaInputWrap>
              <SmallNumInput
                type="number"
                inputMode="decimal"
                min="0"
                max="99"
                aria-label="Porcentaje de merma o secado"
                value={mermaPct}
                onChange={(e) => setMermaPct(e.target.value)}
              />
              <span style={{ fontSize: 13, fontWeight: 600 }}>%</span>
            </MermaInputWrap>
            <KpiSub>
              {mermaValida > 0
                ? `Crudo: ${fmtKg(totalMezclaG)} kg`
                : "Opcional (0 = sin merma)"}
            </KpiSub>
          </KpiBox>
        </KpiGrid>

        <ActionBar>
          <BtnPrimary type="button" disabled={guardando} onClick={() => guardarReceta(false)}>
            <Save aria-hidden="true" />
            {guardando
              ? "Guardando..."
              : recetaActiva
                ? "Guardar cambios"
                : "Guardar receta"}
          </BtnPrimary>
          {recetaActiva && (
            <>
              <BtnSecondary type="button" disabled={guardando} onClick={() => guardarReceta(true)}>
                <Copy aria-hidden="true" />
                Guardar como nueva
              </BtnSecondary>
              <DelBtn
                type="button"
                aria-label={`Eliminar receta ${recetaActiva.titulo}`}
                title="Eliminar receta"
                onClick={eliminarRecetaActiva}
                style={{ marginLeft: "auto" }}
              >
                <Trash2 aria-hidden="true" />
              </DelBtn>
            </>
          )}
        </ActionBar>
      </SummaryCard>

      {alertasSalCura.length > 0 && (
        <SafetyAlert role="alert">
          <AlertTriangle aria-hidden="true" />
          <span>
            <strong>Revisá la sal de cura:</strong>{" "}
            {alertasSalCura
              .map((k) => `${k.nombre} (${fmtPct(parseNum(k.pct))}%)`)
              .join(", ")}{" "}
            está por encima del rango habitual (0,24% – 0,38%). Verificá la cantidad antes de mezclar.
          </span>
        </SafetyAlert>
      )}

      {/* Bloque 1: Carnes y grasas */}
      <Card>
        <CardHead>
          <CardTitle>
            <Beef aria-hidden="true" />
            1. Carnes y grasas
          </CardTitle>
          <ModeToggle role="group" aria-label="Modo de ajuste de carnes">
            <ModeBtn
              type="button"
              $active={mantenerProporcion}
              onClick={() => setMantenerProporcion(true)}
            >
              <Lock aria-hidden="true" />
              Mantener proporción
            </ModeBtn>
            <ModeBtn
              type="button"
              $active={!mantenerProporcion}
              onClick={() => setMantenerProporcion(false)}
            >
              <Unlock aria-hidden="true" />
              Ajustar a mano
            </ModeBtn>
          </ModeToggle>
        </CardHead>

        <CardHelpBar>
          {mantenerProporcion
            ? "Si cambiás el peso de una carne, el tocino y los condimentos se ajustan solos manteniendo la proporción."
            : "Podés cambiar cada carne por separado (por ejemplo, más cerdo y menos tocino). Los condimentos se recalculan igual."}
        </CardHelpBar>

        {totalCarnesG > 0 && carnes.length > 0 && (
          <RatioWrap>
            <RatioBar role="img" aria-label="Proporción visual de carnes y grasas">
              {carnes.map((c, idx) => {
                const pct = (parseNum(c.gramos) / totalCarnesG) * 100;
                if (pct <= 0) return null;
                return (
                  <RatioSeg
                    key={c.id}
                    $pct={pct}
                    $color={RATIO_COLORS[idx % RATIO_COLORS.length]}
                  />
                );
              })}
            </RatioBar>
            <RatioLegend>
              {carnes.map((c, idx) => {
                const pct = (parseNum(c.gramos) / totalCarnesG) * 100;
                if (pct <= 0) return null;
                return (
                  <RatioLegendItem key={c.id}>
                    <RatioDot $color={RATIO_COLORS[idx % RATIO_COLORS.length]} aria-hidden="true" />
                    <span>{c.nombre || "Sin nombre"}</span>
                    <strong>{fmtPct(pct)}%</strong>
                  </RatioLegendItem>
                );
              })}
            </RatioLegend>
          </RatioWrap>
        )}

        <TableScroll>
          <RowHead>
            <span>Ingrediente</span>
            <span style={{ textAlign: "right" }}>
              Cantidad ({unidadCarnes})
            </span>
            <span style={{ textAlign: "right" }}>% de la carne</span>
            <span />
          </RowHead>

          {carnes.length === 0 && (
            <EmptyMsg>Agregá al menos una carne o grasa.</EmptyMsg>
          )}

          {carnes.map((c) => {
            const pct = totalCarnesG > 0 ? (c.gramos / totalCarnesG) * 100 : 0;
            const displayVal =
              unidadCarnes === "kg"
                ? roundNum(c.gramos / 1000, 3)
                : roundNum(c.gramos, 1);

            return (
              <RowBase key={c.id}>
                <CellInput
                  $ghost
                  list="sugerencias-carnes"
                  aria-label="Nombre de la carne"
                  placeholder="Ej: Carne de cerdo, panceta..."
                  value={c.nombre}
                  onChange={(e) => updateCarneNombre(c.id, e.target.value)}
                />
                <InputWithSuffix>
                  <CellInput
                    $mono
                    $bold
                    $right
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step={unidadCarnes === "kg" ? "0.1" : "50"}
                    aria-label={`Cantidad de ${c.nombre || "carne"}`}
                    value={displayVal === 0 ? "" : displayVal}
                    placeholder="0"
                    onFocus={() => iniciarEdicionCarne(c.id)}
                    onChange={(e) => updateCarnePeso(c.id, e.target.value)}
                  />
                  <Suffix>{unidadCarnes}</Suffix>
                </InputWithSuffix>
                <PctBadge>{fmtPct(pct)}%</PctBadge>
                <DelBtn
                  type="button"
                  aria-label={`Quitar ${c.nombre || "carne"}`}
                  title="Quitar"
                  onClick={() => removeCarne(c.id)}
                >
                  <Trash2 aria-hidden="true" />
                </DelBtn>
              </RowBase>
            );
          })}
        </TableScroll>

        <CardFooter>
          <AddRowBtn type="button" onClick={addCarne}>
            <Plus aria-hidden="true" />
            Agregar carne o grasa
          </AddRowBtn>
          <span style={{ fontSize: 13, color: "#6B5B4B" }}>
            <Scale size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} aria-hidden="true" />
            Total carnes: <strong>{fmtG(totalCarnesG)} g</strong> ({fmtKg(totalCarnesG)} kg)
          </span>
        </CardFooter>
      </Card>

      {/* Bloque 2: Condimentos, sales y líquidos */}
      <Card>
        <CardHead>
          <CardTitle>
            <Sparkles aria-hidden="true" />
            2. Condimentos, sales y líquidos
          </CardTitle>
          <CardHelp>
            Editá el <strong>%</strong> o los <strong>gramos</strong> — el otro se recalcula solo.
          </CardHelp>
        </CardHead>

        <TableScroll>
          <RowHead>
            <span>Ingrediente</span>
            <span style={{ textAlign: "right" }}>Gramos</span>
            <span style={{ textAlign: "right" }}>% sobre carnes</span>
            <span />
          </RowHead>

          {condimentos.length === 0 && (
            <EmptyMsg>Agregá sal, especias, líquidos o aditivos.</EmptyMsg>
          )}

          {condimentos.map((k) => {
            const pctNum = k.pct === "" ? 0 : parseNum(k.pct);
            const gramosCalc = totalCarnesG * (pctNum / 100);
            const gramosDisplay = roundNum(gramosCalc, gramosCalc < 10 ? 2 : 1);

            return (
              <RowBase key={k.id}>
                <CellInput
                  $ghost
                  list="sugerencias-condimentos"
                  aria-label="Nombre del condimento"
                  placeholder="Ej: Sal, pimentón, ajo..."
                  value={k.nombre}
                  onChange={(e) => updateCondNombre(k.id, e.target.value)}
                />
                <InputWithSuffix>
                  <CellInput
                    $mono
                    $bold
                    $right
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    aria-label={`Gramos de ${k.nombre || "condimento"}`}
                    value={gramosDisplay === 0 && totalCarnesG === 0 ? "" : gramosDisplay}
                    placeholder="0"
                    onChange={(e) => updateCondGramos(k.id, e.target.value)}
                  />
                  <Suffix>g</Suffix>
                </InputWithSuffix>
                <InputWithSuffix>
                  <CellInput
                    $mono
                    $right
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.1"
                    aria-label={`Porcentaje de ${k.nombre || "condimento"}`}
                    value={k.pct}
                    placeholder="0"
                    onChange={(e) => updateCondPct(k.id, e.target.value)}
                  />
                  <Suffix>%</Suffix>
                </InputWithSuffix>
                <DelBtn
                  type="button"
                  aria-label={`Quitar ${k.nombre || "condimento"}`}
                  title="Quitar"
                  onClick={() => removeCondimento(k.id)}
                >
                  <Trash2 aria-hidden="true" />
                </DelBtn>
              </RowBase>
            );
          })}
        </TableScroll>

        <CardFooter>
          <AddRowBtn type="button" onClick={addCondimento}>
            <Plus aria-hidden="true" />
            Agregar condimento o líquido
          </AddRowBtn>
          <span style={{ fontSize: 13, color: "#6B5B4B" }}>
            Total condimentos: <strong>{fmtG(totalCondimentosG)} g</strong>
          </span>
        </CardFooter>
      </Card>

      {/* Listas de autocompletado (ingredientes precargados + insumos de la app) */}
      <datalist id="sugerencias-carnes">
        {sugerenciasCarnes.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      <datalist id="sugerencias-condimentos">
        {sugerenciasCondimentos.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
    </PageWrap>
  );
}

export default Chacinados;
