const coats = 5;

/** The same person keeps the same coat for the whole trip. */
export function coatOf(id: string) {
  let sum = 0;
  for (const letter of id) sum += letter.charCodeAt(0);
  return sum % coats;
}

export default function PersonFigure({ id, walking = false }: { id: string; walking?: boolean }) {
  return (
    <svg className={`person coat-${coatOf(id)} ${walking ? "walking" : ""}`} viewBox="0 0 12 24" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="6" cy="3.4" r="3.1" />
      <rect x="2.4" y="7.2" width="7.2" height="9.4" rx="3" />
      <rect className="leg" x="3" y="14" width="2.6" height="9.6" rx="1.3" />
      <rect className="leg" x="6.4" y="14" width="2.6" height="9.6" rx="1.3" />
    </svg>
  );
}
