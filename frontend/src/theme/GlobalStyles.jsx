import { Global, css } from '@emotion/react';

export function GlobalStyles() {
  return (
    <Global
      styles={(theme) => css`
        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          overflow-x: hidden;
          overflow-y: auto;
          background-color: ${theme.colors.background};
          font-family: ${theme.fonts.body};
          color: ${theme.colors.textPrimary};
          font-size: 1rem;
          -webkit-font-smoothing: antialiased;
        }

        h1,
        h2,
        h3,
        h4,
        h5,
        h6 {
          font-family: ${theme.fonts.heading};
          color: ${theme.colors.textPrimary};
          margin-top: 0;
        }

        a {
          text-decoration: none;
          color: inherit;
        }

        p {
          margin: 0;
        }

        .btn {
          border-radius: ${theme.radii.md};
          font-weight: 500;
          height: 44px;
          padding: 0 1.25rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        }

        .btn-primary {
          background-color: ${theme.colors.primary};
          border-color: ${theme.colors.primary};
          color: ${theme.colors.surface};
        }

        .btn-primary:hover,
        .btn-primary:focus,
        .btn-primary:active {
          background-color: ${theme.colors.navy};
          border-color: ${theme.colors.navy};
          color: ${theme.colors.surface};
        }

        .btn-outline-secondary,
        .btn-light {
          border-color: ${theme.colors.borderInput};
          color: ${theme.colors.textPrimary};
          background-color: ${theme.colors.surface};
        }

        .btn-outline-danger {
          border-color: ${theme.colors.borderInput};
          color: ${theme.colors.danger};
          background-color: ${theme.colors.surface};
        }

        .btn-outline-danger:hover {
          background-color: ${theme.colors.danger};
          border-color: ${theme.colors.danger};
          color: ${theme.colors.surface};
        }

        .card {
          background-color: ${theme.colors.surface};
          border: 1px solid ${theme.colors.border};
          border-radius: ${theme.radii.lg};
        }

        .form-control,
        .form-select {
          border-radius: ${theme.radii.md};
          border: 1px solid ${theme.colors.borderInput};
          color: ${theme.colors.textPrimary};
          background-color: ${theme.colors.surface};
          min-height: 44px;
        }

        .form-control::placeholder {
          color: ${theme.colors.textMuted};
        }

        .form-control:focus,
        .form-select:focus {
          border-color: ${theme.colors.primary};
          box-shadow: 0 0 0 3px ${theme.colors.navySoft};
        }

        textarea.form-control {
          min-height: 110px;
        }

        .modal-content {
          background-color: ${theme.colors.surface};
          border: 1px solid ${theme.colors.border};
          border-radius: ${theme.radii.lg};
        }

        .modal-header,
        .modal-footer {
          border-color: ${theme.colors.border};
        }
      `}
    />
  );
}
