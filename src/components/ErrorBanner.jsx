import styled from "styled-components";
import { AlertCircle, RefreshCw } from "lucide-react";

const Wrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  background: ${(p) => p.theme.colors.dangerLight};
  border: 1px solid ${(p) => p.theme.colors.danger}44;
  border-radius: ${(p) => p.theme.radii.md};
  padding: 16px 18px;
  margin-bottom: 18px;
`;

const Info = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: ${(p) => p.theme.colors.text};
  font-size: 14px;

  svg {
    width: 18px;
    height: 18px;
    color: ${(p) => p.theme.colors.danger};
    flex-shrink: 0;
  }
`;

const RetryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: ${(p) => p.theme.radii.sm};
  border: 1px solid ${(p) => p.theme.colors.borderStrong};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font-family: ${(p) => p.theme.fonts.sans};
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;

  svg {
    width: 14px;
    height: 14px;
  }

  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
`;

function ErrorBanner({ message = "No se pudieron cargar los datos. Probá de nuevo en un momento.", onRetry }) {
  return (
    <Wrap role="alert">
      <Info>
        <AlertCircle aria-hidden="true" />
        <span>{message}</span>
      </Info>
      {onRetry && (
        <RetryBtn type="button" onClick={onRetry}>
          <RefreshCw aria-hidden="true" />
          Reintentar
        </RetryBtn>
      )}
    </Wrap>
  );
}

export default ErrorBanner;
