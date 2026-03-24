import { useTheme, type ThemeMode } from '../../context/ThemeContext';

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  const themes: { value: ThemeMode; fill: string; outline?: boolean }[] = [
    { value: 'black-yellow', fill: 'bg-black', outline: true }, // Black with white outline (selected style)
    { value: 'black-white', fill: 'bg-gray-500' }, // Gray fill
    { value: 'normal', fill: 'bg-white' }, // White fill
  ];

  return (
    <div className="flex items-center gap-3">
      {/* Label with yellow bar indicator */}
      <div className="flex items-center gap-2">
        <div className="h-5 w-0.5 bg-yellow-400"></div>
        <span className="text-sm font-medium text-yellow-400">Contrast Theme:</span>
      </div>
      
      {/* Theme circles */}
      <div className="flex items-center gap-2.5">
        {themes.map((t) => {
          const isSelected = theme === t.value;
          return (
            <button
              key={t.value}
              onClick={() => setTheme(t.value)}
              className={`h-7 w-7 rounded-full transition-all hover:scale-110 ${
                t.fill
              } ${
                isSelected && t.outline
                  ? 'ring-2 ring-white ring-offset-0'
                  : ''
              }`}
              style={
                isSelected && t.outline
                  ? {
                      boxShadow: '0 0 0 2px white',
                    }
                  : {}
              }
              title={
                t.value === 'black-yellow'
                  ? 'Black & Yellow Contrast'
                  : t.value === 'black-white'
                  ? 'Black & White'
                  : 'Normal Color'
              }
            />
          );
        })}
      </div>
    </div>
  );
}
