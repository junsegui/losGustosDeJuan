export const theme = {
  colors: {
    // Fondos (blanco limpio + gris zinc ultra suave)
    background: "#FAFAFA",
    surface: "#FFFFFF",
    surfaceAlt: "#F4F4F5",
    surfaceHover: "#ECECEF",

    // Acento principal (naranja culinario vibrante y moderno)
    primary: "#EA580C",
    primaryHover: "#C2410C",
    primaryLight: "#FFF7ED",

    // Texto (slate oscuro, alto contraste y lectura nítida)
    text: "#0F172A",
    textMuted: "#52525B",
    textLight: "#71717A",

    // Estados
    success: "#16A34A",
    successLight: "#F0FDF4",
    warning: "#D97706",
    warningLight: "#FFFBEB",
    danger: "#DC2626",
    dangerLight: "#FEF2F2",
    info: "#2563EB",
    infoLight: "#EFF6FF",

    // Bordes limpios
    border: "#E4E4E7",
    borderStrong: "#D4D4D8",
  },
  fonts: {
    // Mantenemos la clave "serif" por compatibilidad, usando Outfit para títulos/KPIs
    serif: '"Outfit", system-ui, sans-serif',
    sans: '"Work Sans", system-ui, sans-serif',
    mono: '"DM Mono", ui-monospace, monospace',
  },
  radii: {
    sm: "8px",
    md: "12px",
    lg: "16px",
  },
  shadows: {
    sm: "0 1px 2px rgba(15, 23, 42, 0.04)",
    md: "0 4px 14px rgba(15, 23, 42, 0.06)",
    lg: "0 12px 32px rgba(15, 23, 42, 0.10)",
  },
};
