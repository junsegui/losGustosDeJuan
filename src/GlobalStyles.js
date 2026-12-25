import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  /* Mejorar scroll en mobile */
  * {
    -webkit-tap-highlight-color: transparent;
  }

  /* Foco visible consistente para navegación con teclado */
  :focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.primary};
    outline-offset: 2px;
  }

  /* Inputs más grandes en mobile para evitar zoom en iOS */
  @media (max-width: 768px) {
    input, select, textarea {
      font-size: 16px !important;
    }

    /* Botones más fáciles de tocar sin deformar links inline */
    button:not([data-inline-link]) {
      min-height: 40px;
    }

    /* Modales full-width en mobile */
    .modal-overlay {
      padding: 12px;
      align-items: flex-end;
    }
  }

  /* Respetar preferencia de movimiento reducido */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }

  /* Impresión limpia para recetas de chacinados */
  @media print {
    aside, header {
      display: none !important;
    }
    main {
      padding: 0 !important;
      background: #ffffff !important;
    }
  }
`;

export default GlobalStyles;
