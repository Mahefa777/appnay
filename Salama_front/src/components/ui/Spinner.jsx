/**
 * Spinner « ligne de vie » (heartbeat) utilisé pour les chargements
 * de données et de page.
 *
 * @param {number|string} size  largeur en px (la hauteur est calculée automatiquement)
 * @param {string} className     classes utilitaires (layout / couleur : text-teal-600…)
 * @param {string} color         couleur explicite (prioritaire sur les classes texte)
 */
export function Spinner({ size = 32, className = '', color, style, label }) {
  const dimension = typeof size === 'number' ? `${size}px` : size;

  return (
    <svg
      className={`pulse-spinner ${className}`.trim()}
      viewBox="0 0 50 31.25"
      width={dimension}
      height={dimension}
      preserveAspectRatio="xMidYMid meet"
      role={label ? 'status' : 'img'}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        '--uib-size': dimension,
        ...(color ? { '--uib-color': color } : null),
        ...style
      }}
    >
      <path
        className="pulse-spinner__track"
        strokeWidth="4"
        fill="none"
        pathLength="100"
        d="M0.625 21.5 h10.25 l3.75 -5.875 l7.375 15 l9.75 -30 l7.375 20.875 v0 h10.25"
      />
      <path
        className="pulse-spinner__car"
        strokeWidth="4"
        fill="none"
        pathLength="100"
        d="M0.625 21.5 h10.25 l3.75 -5.875 l7.375 15 l9.75 -30 l7.375 20.875 v0 h10.25"
      />
    </svg>
  );
}

/** Loader pleine page (centré) utilisé par les guards / pages. */
export function PageSpinner({ size = 48, className = '', color, label = 'Chargement…' }) {
  return (
    <div className={`min-h-[200px] flex items-center justify-center ${className}`.trim()}>
      <Spinner size={size} color={color} label={label} />
    </div>
  );
}

export default Spinner;
