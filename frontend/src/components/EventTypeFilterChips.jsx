import styled from '@emotion/styled';

const ChipsGroup = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const FilterChip = styled('button', {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  border-radius: ${({ theme }) => theme.radii.pill};
  padding: 0.45rem 1.1rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.15s ease;
  border: 2px solid
    ${({ theme, $active, $themeKey }) => {
      if (!$active) return 'transparent';
      if (!$themeKey) return theme.colors.navy;
      return theme.colors.evento[$themeKey].text;
    }};
  background-color: ${({ theme, $active, $themeKey }) => {
    if (!$themeKey) {
      return $active ? theme.colors.navy : theme.colors.surface;
    }
    return theme.colors.evento[$themeKey].bg;
  }};
  color: ${({ theme, $active, $themeKey }) => {
    if (!$themeKey) {
      return $active ? theme.colors.surface : theme.colors.textPrimary;
    }
    return theme.colors.evento[$themeKey].text;
  }};
  box-shadow: ${({ theme, $active }) =>
    $active ? `0 2px 8px ${theme.colors.navySoft}` : 'none'};

  &:hover {
    transform: translateY(-1px);
  }
`;

const TYPE_FILTERS = [
  { value: '', label: 'Todos', themeKey: null },
  { value: 'CONFERENCIA', label: 'Conferencias', themeKey: 'conferencia' },
  { value: 'TALLER', label: 'Talleres', themeKey: 'taller' },
  { value: 'SEMINARIO', label: 'Seminarios', themeKey: 'seminario' },
];

export function EventTypeFilterChips({ selectedType, onChange }) {
  return (
    <ChipsGroup role="group" aria-label="Filtrar por tipo de evento">
      {TYPE_FILTERS.map((filter) => {
        const isActive = selectedType === filter.value;
        return (
          <FilterChip
            key={filter.label}
            type="button"
            $active={isActive}
            $themeKey={filter.themeKey}
            aria-pressed={isActive}
            onClick={() => onChange(filter.value)}
          >
            {filter.label}
          </FilterChip>
        );
      })}
    </ChipsGroup>
  );
}
