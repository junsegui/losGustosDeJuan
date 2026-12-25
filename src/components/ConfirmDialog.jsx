import { useState, useCallback, useEffect, useRef, createContext, useContext } from "react";
import styled from "styled-components";
import { AlertTriangle } from "lucide-react";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(26, 18, 8, 0.45);
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: fadeConfirm 0.14s ease;

  @keyframes fadeConfirm {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

const Box = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.lg};
  box-shadow: ${(p) => p.theme.shadows.lg};
  width: 100%;
  max-width: 400px;
  overflow: hidden;
  animation: slideConfirm 0.14s ease;

  @keyframes slideConfirm {
    from { transform: translateY(10px) scale(0.98); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
`;

const Body = styled.div`
  padding: 22px 24px 18px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
`;

const IconWrap = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${(p) => (p.$danger ? p.theme.colors.dangerLight : p.theme.colors.warningLight)};
  color: ${(p) => (p.$danger ? p.theme.colors.danger : p.theme.colors.warning)};
  display: grid;
  place-items: center;
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const Title = styled.h3`
  font-family: ${(p) => p.theme.fonts.serif};
  font-size: 20px;
  color: ${(p) => p.theme.colors.text};
  margin: 0 0 4px;
  line-height: 1.2;
`;

const Message = styled.p`
  font-size: 14px;
  color: ${(p) => p.theme.colors.textMuted};
  line-height: 1.45;
  margin: 0;
`;

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 20px;
  background: ${(p) => p.theme.colors.surfaceAlt};
  border-top: 1px solid ${(p) => p.theme.colors.border};
`;

const CancelBtn = styled.button`
  padding: 9px 16px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.borderStrong};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
`;

const ConfirmBtn = styled.button`
  padding: 9px 18px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: none;
  background: ${(p) => (p.$danger ? p.theme.colors.danger : p.theme.colors.primary)};
  color: #fff;
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    filter: brightness(0.92);
  }
`;

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolverRef = useRef(null);
  const cancelRef = useRef(null);

  const confirm = useCallback((options) => {
    const opts =
      typeof options === "string"
        ? { title: "Confirmar", message: options }
        : options || {};
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setState({
        title: opts.title || "¿Estás seguro?",
        message: opts.message || "",
        confirmLabel: opts.confirmLabel || "Sí, eliminar",
        cancelLabel: opts.cancelLabel || "Cancelar",
        danger: opts.danger !== false,
      });
    });
  }, []);

  const close = useCallback((result) => {
    setState(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!state) return;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") close(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, close]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state && (
        <Overlay onClick={() => close(false)}>
          <Box
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-desc"
            onClick={(e) => e.stopPropagation()}
          >
            <Body>
              <IconWrap $danger={state.danger}>
                <AlertTriangle aria-hidden="true" />
              </IconWrap>
              <div>
                <Title id="confirm-dialog-title">{state.title}</Title>
                {state.message && (
                  <Message id="confirm-dialog-desc">{state.message}</Message>
                )}
              </div>
            </Body>
            <Footer>
              <CancelBtn ref={cancelRef} type="button" onClick={() => close(false)}>
                {state.cancelLabel}
              </CancelBtn>
              <ConfirmBtn
                type="button"
                $danger={state.danger}
                onClick={() => close(true)}
              >
                {state.confirmLabel}
              </ConfirmBtn>
            </Footer>
          </Box>
        </Overlay>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
