export default function ProgressBar({ label, value, max, pct, color = 'blue', showAmount }) {
  const percent = pct !== undefined ? pct : max > 0 ? Math.round((value / max) * 100) : 0;
  const clampedPct = Math.min(percent, 100);

  const colorMap = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
  };

  const getTrackColor = () => {
    if (clampedPct >= 100) return 'bg-green-500';
    if (clampedPct >= 50) return 'bg-blue-500';
    if (clampedPct >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm text-gray-500">
          {value !== undefined && max !== undefined ? `${value} / ${max}` : ''} 
          <span className="font-semibold ml-1">{clampedPct}%</span>
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full transition-all duration-500 ${colorMap[color] || getTrackColor()}`}
          style={{ width: `${clampedPct}%` }}
        />
      </div>
      {showAmount && (
        <p className="text-xs text-gray-400 mt-0.5">
          {clampedPct >= 100 ? '✅ Target achieved' : `${max - value} more to reach target`}
        </p>
      )}
    </div>
  );
}
