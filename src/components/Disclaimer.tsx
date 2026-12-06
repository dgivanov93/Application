export const DISCLAIMER_TEXT =
  'AeroLoad 3D is a planning and visualization tool only. It does not approve aircraft loading, ' +
  'airworthiness, flight safety, or weight and balance. Actual loading must follow approved aircraft ' +
  'documentation and operator procedures.';

export function Disclaimer() {
  return (
    <footer className="disclaimer" role="note" aria-label="Safety disclaimer">
      <span className="disclaimer-icon" aria-hidden="true">⚠</span>
      <p>{DISCLAIMER_TEXT}</p>
    </footer>
  );
}
