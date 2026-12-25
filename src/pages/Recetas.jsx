import { useState, useEffect, useCallback } from "react";
import styled from "styled-components";
import { Plus, Pencil, Trash2, Search, X, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useToast } from "../components/Toast";
import { useConfirm } from "../components/ConfirmDialog";
import ErrorBanner from "../components/ErrorBanner";
import { SkeletonCards } from "../components/Skeleton";
import { formatPrecio, costoIngrediente } from "../lib/calculos";

// ── shared primitives ─────────────────────────────────────────────────────────

const FieldLabel = styled.label`
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: ${(p) => p.theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 5px;
`;

const Input = styled.input`
  width: 100%;
  background: ${(p) => p.theme.colors.background};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  padding: 9px 12px;
  outline: none;
  transition: border-color 0.15s;
  &:focus { border-color: ${(p) => p.theme.colors.primary}; }
  &::placeholder { color: ${(p) => p.theme.colors.textLight}; }
`;

const SelectEl = styled.select`
  width: 100%;
  background: ${(p) => p.theme.colors.background};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.sm};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  padding: 9px 12px;
  outline: none;
  cursor: pointer;
  &:focus { border-color: ${(p) => p.theme.colors.primary}; }
`;

const BtnPrimary = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: none;
  background: ${(p) => p.theme.colors.primary};
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  font-family: ${(p) => p.theme.fonts.sans};
  cursor: pointer;
  transition: background 0.12s;
  svg { width: 14px; height: 14px; }
  &:hover { background: ${(p) => p.theme.colors.primaryHover}; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const BtnGhost = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font-size: 13px;
  font-weight: 500;
  font-family: ${(p) => p.theme.fonts.sans};
  cursor: pointer;
  transition: background 0.12s;
  svg { width: 14px; height: 14px; }
  &:hover { background: ${(p) => p.theme.colors.surfaceHover}; }
`;

const BtnSm = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font-size: 12px;
  font-weight: 500;
  font-family: ${(p) => p.theme.fonts.sans};
  cursor: pointer;
  svg { width: 12px; height: 12px; }
  &:hover { background: ${(p) => p.theme.colors.surfaceHover}; }
`;

const IconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => (p.$danger ? p.theme.colors.danger : p.theme.colors.textMuted)};
  cursor: pointer;
  transition: background 0.12s;
  svg { width: 13px; height: 13px; }
  &:hover {
    background: ${(p) => (p.$danger ? p.theme.colors.dangerLight : p.theme.colors.surfaceHover)};
    color: ${(p) => (p.$danger ? p.theme.colors.danger : p.theme.colors.text)};
  }
`;

// ── layout ────────────────────────────────────────────────────────────────────

const PageHead = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
  @media (max-width: 640px) { flex-direction: column; }
`;

const PageTitle = styled.h1`
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 28px;
  color: ${(p) => p.theme.colors.text};
  margin: 0 0 4px;
`;

const PageSub = styled.div`
  font-size: 13.5px;
  color: ${(p) => p.theme.colors.textMuted};
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
`;

const SearchWrap = styled.div`
  position: relative;
  flex: 1;
  max-width: 300px;
  svg {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    width: 14px;
    height: 14px;
    color: ${(p) => p.theme.colors.textMuted};
    pointer-events: none;
  }
`;

const SearchInput = styled(Input)`
  padding-left: 32px;
`;

const Counter = styled.div`
  margin-left: auto;
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.textMuted};
`;

const TableWrap = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

const COLS = "2fr 1fr 120px 120px 130px 76px";

const THead = styled.div`
  display: grid;
  grid-template-columns: ${COLS};
  gap: 12px;
  min-width: 720px;
  padding: 10px 18px;
  background: ${(p) => p.theme.colors.surfaceAlt};
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(p) => p.theme.colors.textMuted};
`;

const RecetaItemWrap = styled.div`
  min-width: 720px;
  border-bottom: 1px solid ${(p) => p.theme.colors.border};

  &:last-child {
    border-bottom: none;
  }
`;

const TRow = styled.div`
  display: grid;
  grid-template-columns: ${COLS};
  gap: 12px;
  align-items: center;
  padding: 14px 18px;
  transition: background 0.12s;

  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
`;

const RecetaNombre = styled.div`
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 16px;
  font-weight: 600;
  color: ${(p) => p.theme.colors.text};
  line-height: 1.2;
`;

const RecetaSub = styled.div`
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.textMuted};
  margin-top: 2px;
`;

const ToggleIngBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 99px;
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => (p.$open ? p.theme.colors.primaryLight : p.theme.colors.background)};
  color: ${(p) => (p.$open ? p.theme.colors.primaryHover : p.theme.colors.textMuted)};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;

  svg {
    width: 13px;
    height: 13px;
  }

  &:hover {
    border-color: ${(p) => p.theme.colors.borderStrong};
    color: ${(p) => p.theme.colors.text};
  }
`;

const IngPanel = styled.div`
  background: ${(p) => p.theme.colors.background};
  border-top: 1px solid ${(p) => p.theme.colors.border};
  padding: 12px 18px 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const IngChip = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: ${(p) => p.theme.radii.sm};
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.text};
`;

const IngCant = styled.span`
  font-family: ${(p) => p.theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  color: ${(p) => p.theme.colors.textMuted};
`;

const SubPill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 99px;
  font-size: 10px;
  font-weight: 600;
  background: ${(p) => p.theme.colors.infoLight};
  color: ${(p) => p.theme.colors.info};
`;

const CellVal = styled.div`
  font-family: ${(p) => p.theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 13.5px;
  font-weight: ${(p) => (p.$bold ? "600" : "500")};
  color: ${(p) => (p.$bold ? p.theme.colors.text : p.theme.colors.textMuted)};
`;

const CellText = styled.div`
  font-size: 13.5px;
  color: ${(p) => p.theme.colors.text};
`;

const EmptyWrap = styled.div`
  text-align: center;
  padding: 48px 24px;
  color: ${(p) => p.theme.colors.textMuted};
  font-size: 13.5px;
  grid-column: 1 / -1;
`;

// ── modal ─────────────────────────────────────────────────────────────────────

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: fadein 0.15s;
  @keyframes fadein { from { opacity: 0; } to { opacity: 1; } }
`;

const ModalBox = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.lg};
  box-shadow: ${(p) => p.theme.shadows.lg};
  width: 100%;
  max-width: 580px;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideup 0.15s;
  @keyframes slideup { from { transform: translateY(16px); opacity: 0; } to { transform: none; opacity: 1; } }
`;

const ModalHead = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px 24px 16px;
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
`;

const ModalTitle = styled.div`
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 20px;
  color: ${(p) => p.theme.colors.text};
`;

const ModalSub = styled.div`
  font-size: 12.5px;
  color: ${(p) => p.theme.colors.textMuted};
  margin-top: 2px;
`;

const ModalBody = styled.div`
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const ModalFoot = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 24px;
  background: ${(p) => p.theme.colors.surfaceAlt};
  border-top: 1px solid ${(p) => p.theme.colors.border};
`;

const Grid3 = styled.div`
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 10px;
  @media (max-width: 480px) { grid-template-columns: 1fr; }
`;

const IngSection = styled.div``;

const IngSectionHead = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const IngSectionLabel = styled.div`
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(p) => p.theme.colors.textMuted};
`;

const IngFormRow = styled.div`
  display: grid;
  grid-template-columns: 100px 1fr 80px 70px 28px;
  gap: 6px;
  align-items: center;
  margin-bottom: 6px;
  @media (max-width: 500px) { grid-template-columns: 1fr 1fr; }
`;

const RemoveBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: none;
  background: none;
  color: ${(p) => p.theme.colors.textMuted};
  cursor: pointer;
  svg { width: 14px; height: 14px; }
  &:hover { color: ${(p) => p.theme.colors.danger}; background: ${(p) => p.theme.colors.dangerLight}; }
`;

const CostBox = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
  background: ${(p) => p.theme.colors.primaryLight};
  border: 1px solid ${(p) => p.theme.colors.primary}44;
  border-radius: ${(p) => p.theme.radii.md};
  overflow: hidden;
`;

const CostCell = styled.div`
  padding: 12px 14px;
  border-right: 1px solid ${(p) => p.theme.colors.primary}33;
  &:last-child { border-right: none; }
`;

const CostLbl = styled.div`
  font-size: 10.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(p) => p.theme.colors.textMuted};
  margin-bottom: 3px;
`;

const CostVal = styled.div`
  font-family: ${(p) => p.theme.fonts.mono};
  font-variant-numeric: tabular-nums;
  font-size: 16px;
  font-weight: 700;
  color: ${(p) => p.$accent ? p.theme.colors.primaryHover : p.theme.colors.text};
`;

const UNIDADES = ["gr", "kg", "ml", "l", "un", "porcion"];

// ── RecetaModal ───────────────────────────────────────────────────────────────

function RecetaModal({ receta, insumos, subRecetas, onClose, onSaved }) {
  const [form, setForm] = useState({
    nombre: receta?.nombre || "",
    categoria: receta?.categoria || "",
    rinde: receta?.rinde || 1,
    unidad_rinde: receta?.unidad_rinde || "un",
    notas: receta?.notas || "",
  });
  const [ings, setIngs] = useState([]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (receta?.ingredientes_receta) {
      setIngs(
        receta.ingredientes_receta.map((i) => ({
          tipo: i.insumo_id ? "insumo" : "sub-receta",
          insumo_id: i.insumo_id || "",
          sub_receta_id: i.sub_receta_id || "",
          cantidad: i.cantidad,
          unidad: i.unidad,
        }))
      );
    }
  }, [receta]);

  function addIng() {
    setIngs([...ings, { tipo: "insumo", insumo_id: "", sub_receta_id: "", cantidad: "", unidad: "gr" }]);
  }

  function updateIng(i, field, value) {
    const next = [...ings];
    next[i] = { ...next[i], [field]: value };
    if (field === "tipo") { next[i].insumo_id = ""; next[i].sub_receta_id = ""; }
    setIngs(next);
  }

  function removeIng(i) {
    setIngs(ings.filter((_, idx) => idx !== i));
  }

  const costoTotal = ings.reduce((sum, ing) => {
    if (ing.tipo === "insumo" && ing.insumo_id && ing.cantidad) {
      const ins = insumos.find((x) => x.id === ing.insumo_id);
      return sum + costoIngrediente(ins?.costo_unitario, ins?.unidad_medida, ing.cantidad, ing.unidad);
    }
    if (ing.tipo === "sub-receta" && ing.sub_receta_id && ing.cantidad) {
      const sr = subRecetas.find((x) => x.id === ing.sub_receta_id);
      return sum + costoIngrediente(sr?.costo_unitario, sr?.unidad_rinde, ing.cantidad, ing.unidad);
    }
    return sum;
  }, 0);

  const costoPorPorcion = form.rinde > 0 ? costoTotal / parseFloat(form.rinde) : 0;

  async function guardar() {
    if (!form.nombre.trim() || !form.rinde || ings.length === 0) return;

    const payload = {
      nombre: form.nombre,
      categoria: form.categoria || null,
      rinde: parseFloat(form.rinde),
      unidad_rinde: form.unidad_rinde,
      costo_total: costoTotal,
      costo_por_porcion: costoPorPorcion,
      notas: form.notas || null,
    };

    let recetaId = receta?.id;

    if (receta) {
      await supabase.from("recetas").update(payload).eq("id", receta.id);
      await supabase.from("ingredientes_receta").delete().eq("receta_id", receta.id);
    } else {
      const { data } = await supabase.from("recetas").insert(payload).select().single();
      recetaId = data?.id;
    }

    const validos = ings.filter(
      (i) => (i.tipo === "insumo" && i.insumo_id && i.cantidad) ||
             (i.tipo === "sub-receta" && i.sub_receta_id && i.cantidad)
    );
    if (validos.length > 0 && recetaId) {
      await supabase.from("ingredientes_receta").insert(
        validos.map((i) => ({
          receta_id: recetaId,
          insumo_id: i.tipo === "insumo" ? i.insumo_id : null,
          sub_receta_id: i.tipo === "sub-receta" ? i.sub_receta_id : null,
          cantidad: parseFloat(i.cantidad),
          unidad: i.unidad,
        }))
      );
    }
    onSaved();
  }

  const canSave = form.nombre.trim() && form.rinde && ings.length > 0;

  return (
    <Backdrop onClick={onClose}>
      <ModalBox
        role="dialog"
        aria-modal="true"
        aria-label={receta ? "Editar receta" : "Nueva receta"}
        onClick={(e) => e.stopPropagation()}
      >
        <ModalHead>
          <div>
            <ModalTitle>{receta ? "Editar receta" : "Nueva receta"}</ModalTitle>
            <ModalSub>Combiná insumos y sub-recetas para calcular el costo por porción</ModalSub>
          </div>
          <IconBtn onClick={onClose} aria-label="Cerrar" style={{ border: "none", background: "none" }}><X aria-hidden="true" /></IconBtn>
        </ModalHead>

        <ModalBody>
          <div>
            <FieldLabel>Nombre</FieldLabel>
            <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Sándwich de bondiola" />
          </div>

          <Grid3>
            <div>
              <FieldLabel>Categoría</FieldLabel>
              <Input value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} placeholder="Opcional" />
            </div>
            <div>
              <FieldLabel>Rinde</FieldLabel>
              <Input type="number" value={form.rinde} onChange={(e) => setForm({ ...form, rinde: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Unidad</FieldLabel>
              <SelectEl value={form.unidad_rinde} onChange={(e) => setForm({ ...form, unidad_rinde: e.target.value })}>
                <option value="un">un</option>
                <option value="porcion">porción</option>
                <option value="gr">gr</option>
                <option value="ml">ml</option>
              </SelectEl>
            </div>
          </Grid3>

          <IngSection>
            <IngSectionHead>
              <IngSectionLabel>Ingredientes</IngSectionLabel>
              <BtnSm onClick={addIng}><Plus /> Agregar</BtnSm>
            </IngSectionHead>

            {ings.length === 0 && (
              <div style={{ padding: "14px", textAlign: "center", fontSize: 13, color: "#8C7B6B", background: "#F2EDE4", borderRadius: 8 }}>
                Sin ingredientes todavía
              </div>
            )}

            {ings.map((ing, i) => {
              const lista = ing.tipo === "insumo" ? insumos : subRecetas;
              const idKey = ing.tipo === "insumo" ? "insumo_id" : "sub_receta_id";
              return (
                <IngFormRow key={i}>
                  <SelectEl value={ing.tipo} onChange={(e) => updateIng(i, "tipo", e.target.value)}>
                    <option value="insumo">Insumo</option>
                    <option value="sub-receta">Sub-receta</option>
                  </SelectEl>
                  <SelectEl value={ing[idKey]} onChange={(e) => updateIng(i, idKey, e.target.value)}>
                    <option value="">Seleccionar…</option>
                    {lista.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.nombre} ({formatPrecio(x.costo_unitario)}/{x.unidad_medida || x.unidad_rinde})
                      </option>
                    ))}
                  </SelectEl>
                  <Input type="number" placeholder="Cant." value={ing.cantidad} onChange={(e) => updateIng(i, "cantidad", e.target.value)} />
                  <SelectEl value={ing.unidad} onChange={(e) => updateIng(i, "unidad", e.target.value)}>
                    {UNIDADES.map((u) => <option key={u}>{u}</option>)}
                  </SelectEl>
                  <RemoveBtn onClick={() => removeIng(i)} aria-label="Quitar ingrediente" title="Quitar ingrediente"><X aria-hidden="true" /></RemoveBtn>
                </IngFormRow>
              );
            })}
          </IngSection>

          {ings.length > 0 && (
            <CostBox>
              <CostCell>
                <CostLbl>Costo total</CostLbl>
                <CostVal>{formatPrecio(costoTotal)}</CostVal>
              </CostCell>
              <CostCell>
                <CostLbl>Rinde</CostLbl>
                <CostVal>{form.rinde} {form.unidad_rinde}</CostVal>
              </CostCell>
              <CostCell>
                <CostLbl>Costo / {form.unidad_rinde}</CostLbl>
                <CostVal $accent>{formatPrecio(costoPorPorcion)}</CostVal>
              </CostCell>
            </CostBox>
          )}

          <div>
            <FieldLabel>Notas</FieldLabel>
            <Input value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} placeholder="Opcional" />
          </div>
        </ModalBody>

        <ModalFoot>
          <BtnGhost onClick={onClose}>Cancelar</BtnGhost>
          <BtnPrimary onClick={guardar} disabled={!canSave}>
            {receta ? "Guardar cambios" : "Guardar receta"}
          </BtnPrimary>
        </ModalFoot>
      </ModalBox>
    </Backdrop>
  );
}

// ── page ──────────────────────────────────────────────────────────────────────

function Recetas() {
  const toast = useToast();
  const confirm = useConfirm();
  const [recetas, setRecetas] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [subRecetas, setSubRecetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "new" | receta object
  const [expanded, setExpanded] = useState({});

  function toggleExpand(id) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const fetchTodo = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [{ data: recs, error: e1 }, { data: ins, error: e2 }, { data: subs, error: e3 }] = await Promise.all([
      supabase
        .from("recetas")
        .select("*, ingredientes_receta(*, insumos(*), sub_recetas(*))")
        .order("created_at", { ascending: false }),
      supabase.from("insumos").select("*").order("nombre"),
      supabase.from("sub_recetas").select("*").order("nombre"),
    ]);
    if (e1 || e2 || e3) {
      setError("No se pudieron cargar las recetas. Revisá tu conexión o intentá de nuevo.");
    }
    setRecetas(recs || []);
    setInsumos(ins || []);
    setSubRecetas(subs || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTodo(); }, [fetchTodo]);

  async function eliminar(receta) {
    const ok = await confirm({
      title: "Eliminar receta",
      message: `¿Seguro que querés eliminar "${receta.nombre}"?`,
      confirmLabel: "Sí, eliminar",
    });
    if (!ok) return;
    const { error: delError } = await supabase.from("recetas").delete().eq("id", receta.id);
    if (delError) {
      toast("No se pudo eliminar la receta", "error");
      return;
    }
    toast("Receta eliminada");
    fetchTodo();
  }

  const filtered = recetas.filter((r) =>
    r.nombre?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHead>
        <div>
          <PageTitle>Recetas</PageTitle>
          <PageSub>El producto final — sándwiches, hamburguesas, todo lo que vendés.</PageSub>
        </div>
        <BtnPrimary onClick={() => setModal("new")}><Plus /> Nueva receta</BtnPrimary>
      </PageHead>

      <Toolbar>
        <SearchWrap>
          <Search />
          <SearchInput
            placeholder="Buscar receta…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </SearchWrap>
        <Counter>{filtered.length} de {recetas.length}</Counter>
      </Toolbar>

      {error && <ErrorBanner message={error} onRetry={fetchTodo} />}

      {loading && <SkeletonCards count={4} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyWrap>
          {search ? `Sin resultados para "${search}"` : "Todavía no hay recetas cargadas."}
        </EmptyWrap>
      )}

      {!loading && !error && filtered.length > 0 && (
        <TableWrap>
          <THead>
            <span>Receta</span>
            <span>Ingredientes</span>
            <span>Rinde</span>
            <span>Costo total</span>
            <span>Costo / unidad</span>
            <span />
          </THead>

          {filtered.map((r) => {
            const ings = r.ingredientes_receta || [];
            const isOpen = !!expanded[r.id];
            return (
              <RecetaItemWrap key={r.id}>
                <TRow>
                  <div style={{ minWidth: 0 }}>
                    <RecetaNombre>{r.nombre}</RecetaNombre>
                    <RecetaSub>{r.categoria || "Sin categoría"}</RecetaSub>
                  </div>

                  <div>
                    {ings.length > 0 ? (
                      <ToggleIngBtn
                        type="button"
                        $open={isOpen}
                        onClick={() => toggleExpand(r.id)}
                        aria-expanded={isOpen}
                      >
                        {ings.length} ingrediente{ings.length !== 1 ? "s" : ""}
                        {isOpen ? (
                          <ChevronUp aria-hidden="true" />
                        ) : (
                          <ChevronDown aria-hidden="true" />
                        )}
                      </ToggleIngBtn>
                    ) : (
                      <RecetaSub>Sin ingredientes</RecetaSub>
                    )}
                  </div>

                  <CellText>{r.rinde} {r.unidad_rinde}</CellText>
                  <CellVal>{formatPrecio(r.costo_total)}</CellVal>
                  <CellVal $bold>{formatPrecio(r.costo_por_porcion)}</CellVal>

                  <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                    <IconBtn onClick={() => setModal(r)} aria-label={`Editar ${r.nombre}`} title="Editar"><Pencil aria-hidden="true" /></IconBtn>
                    <IconBtn $danger onClick={() => eliminar(r)} aria-label={`Eliminar ${r.nombre}`} title="Eliminar"><Trash2 aria-hidden="true" /></IconBtn>
                  </div>
                </TRow>

                {isOpen && ings.length > 0 && (
                  <IngPanel>
                    {ings.map((ing, i) => {
                      const nombre = ing.insumos?.nombre || ing.sub_recetas?.nombre || "—";
                      const esSub = !!ing.sub_receta_id;
                      return (
                        <IngChip key={i}>
                          {esSub && <SubPill>sub</SubPill>}
                          <span>{nombre}</span>
                          <IngCant>{ing.cantidad} {ing.unidad}</IngCant>
                        </IngChip>
                      );
                    })}
                  </IngPanel>
                )}
              </RecetaItemWrap>
            );
          })}
        </TableWrap>
      )}

      {modal && (
        <RecetaModal
          receta={modal === "new" ? null : modal}
          insumos={insumos}
          subRecetas={subRecetas}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); toast(modal === "new" ? "Receta creada" : "Receta actualizada"); fetchTodo(); }}
        />
      )}
    </div>
  );
}

export default Recetas;
