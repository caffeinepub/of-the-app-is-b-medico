interface DoseFractionSelectorProps {
  value: { numerator: number; denominator: number };
  onChange: (fraction: { numerator: number; denominator: number }) => void;
}

const FRACTIONS = [
  { label: '1 tablet', numerator: 1, denominator: 1 },
  { label: '½ tablet', numerator: 1, denominator: 2 },
  { label: '⅓ tablet', numerator: 1, denominator: 3 },
  { label: '¼ tablet', numerator: 1, denominator: 4 },
];

export default function DoseFractionSelector({ value, onChange }: DoseFractionSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FRACTIONS.map(f => {
        const isSelected = value.numerator === f.numerator && value.denominator === f.denominator;
        return (
          <button
            key={`${f.numerator}/${f.denominator}`}
            type="button"
            onClick={() => onChange({ numerator: f.numerator, denominator: f.denominator })}
            className={`h-12 rounded-xl text-base font-semibold border-2 transition-all duration-200 ${
              isSelected
                ? 'border-mint bg-mint-light text-mint dark:bg-mint/20'
                : 'border-border bg-card text-foreground hover:border-mint/50'
            }`}
          >
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
