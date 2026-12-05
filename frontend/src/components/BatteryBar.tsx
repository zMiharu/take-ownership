/** Battery health shown as a number plus a bar (0-100%). */
export default function BatteryBar({ battery }: { battery: number | null }) {
  if (battery === null) return null;
  const color = battery >= 80 ? 'var(--primary)' : battery >= 50 ? 'var(--secondary)' : 'var(--alert)';
  return (
    <div className="battery" data-testid="battery-bar">
      <span className="battery-value">{battery}%</span>
      <div className="battery-track">
        <div className="battery-fill" style={{ width: `${battery}%`, background: color }} />
      </div>
    </div>
  );
}
