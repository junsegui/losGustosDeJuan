import styled, { keyframes } from "styled-components";

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

export const SkeletonBlock = styled.div`
  height: ${(p) => p.$h || "16px"};
  width: ${(p) => p.$w || "100%"};
  border-radius: ${(p) => p.$r || p.theme.radii.sm};
  background: linear-gradient(
    90deg,
    ${(p) => p.theme.colors.surfaceAlt} 25%,
    ${(p) => p.theme.colors.surfaceHover} 50%,
    ${(p) => p.theme.colors.surfaceAlt} 75%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.4s ease-in-out infinite;
`;

const TableWrap = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  overflow: hidden;
`;

const SkRow = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 80px;
  gap: 16px;
  align-items: center;
  padding: 15px 18px;
  border-bottom: 1px solid ${(p) => p.theme.colors.border};

  &:last-child {
    border-bottom: none;
  }
`;

export function SkeletonTable({ rows = 6 }) {
  return (
    <TableWrap aria-busy="true" aria-label="Cargando datos">
      {Array.from({ length: rows }).map((_, i) => (
        <SkRow key={i}>
          <SkeletonBlock $h="14px" $w={i % 2 === 0 ? "65%" : "50%"} />
          <SkeletonBlock $h="14px" $w="60%" />
          <SkeletonBlock $h="14px" $w="55%" />
          <SkeletonBlock $h="14px" $w="48px" />
        </SkRow>
      ))}
    </TableWrap>
  );
}

const GridWrap = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
`;

const CardWrap = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radii.md};
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export function SkeletonCards({ count = 4 }) {
  return (
    <GridWrap aria-busy="true" aria-label="Cargando datos">
      {Array.from({ length: count }).map((_, i) => (
        <CardWrap key={i}>
          <SkeletonBlock $h="20px" $w="55%" />
          <SkeletonBlock $h="13px" $w="80%" />
          <SkeletonBlock $h="13px" $w="45%" />
        </CardWrap>
      ))}
    </GridWrap>
  );
}
