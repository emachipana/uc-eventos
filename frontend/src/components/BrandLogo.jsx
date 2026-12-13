import styled from '@emotion/styled';

const LogoWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
`;

const IconBox = styled('div', {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: ${({ theme, $inverted }) =>
    $inverted ? theme.colors.surface : theme.colors.navy};
  color: ${({ theme, $inverted }) =>
    $inverted ? theme.colors.navy : theme.colors.surface};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const BrandName = styled('span', {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${({ theme, $inverted }) =>
    $inverted ? theme.colors.surface : theme.colors.navy};
`;

export function BrandLogo({ inverted = false, className }) {
  return (
    <LogoWrapper className={className}>
      <IconBox $inverted={inverted} aria-hidden="true">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M17 6H10C7.23858 6 5 8.23858 5 11V13C5 15.7614 7.23858 18 10 18H17"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M17 10H10.5C9.67157 10 9 10.6716 9 11.5V12.5C9 13.3284 9.67157 14 10.5 14H17"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </IconBox>
      <BrandName $inverted={inverted}>EventosUC</BrandName>
    </LogoWrapper>
  );
}
