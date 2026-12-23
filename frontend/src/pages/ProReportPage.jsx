import { useEffect, useState } from 'react';
import { getProReport, getUsers } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatsCard from '../components/StatsCard';
import ProgressBar from '../components/ProgressBar';

export default function ProReportPage() {
  const { user } = useAuth();
  const [proId, setProId] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [report, setReport] = useState(null);
  const [pros, setPros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'PRO') {
      setProId(user._id);
    } else {
      getUsers().then((r) => setPros((r.data || []).filter((u) => u.role === 'PRO')));
    }
  }, [user]);

  useEffect(() => {
    const id = user?.role === 'PRO' ? user._id : proId;
    if (!id) return;
    setLoading(true);
    setError('');
    getProReport(id, month)
      .then((r) => setReport(r.data))
      .catch(() => setError('Failed to load PRO report.'))
      .finally(() => setLoading(false));
  }, [proId, month, user]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">PRO Report</h1>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-end">
        {user?.role !== 'PRO' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select PRO</label>
            <select className="input w-56" value={proId} onChange={(e) => setProId(e.target.value)}>
              <option value="">Choose PRO…</option>
              {pros.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
          <input type="month" className="input w-40" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </div>

      {loading && <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>}
      {error && <div className="text-red-500 text-center py-8">{error}</div>}

      {report && !loading && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Admissions Done" value={report.completed} subtitle={`Target: ${report.target}`} icon="🎓" color="blue" />
            <StatsCard title="AIET" value={report.aietAdmissions} icon="🏫" color="purple" />
            <StatsCard title="NSDPI" value={report.nsdpiAdmissions} icon="🛠️" color="orange" />
            <StatsCard title="Fee Collected" value={`₹${report.totalFeeCollected?.toLocaleString()}`} icon="💰" color="green" />
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Target Progress</h2>
            <ProgressBar label="Monthly Target" value={report.completed} max={report.target} showAmount />
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-6">
              Incentive Breakdown — <span className="text-primary-600">{report.pro?.name}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Base Salary Status</span>
                  <span className={`font-semibold ${report.compensation.baseSalaryUnlocked ? 'text-green-600' : 'text-red-500'}`}>
                    {report.compensation.baseSalaryUnlocked ? '✅ Unlocked' : '🔒 Locked (need 5 admissions)'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Base Salary</span>
                  <span className="font-semibold">₹{report.compensation.baseSalary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Extra Admissions (above 5)</span>
                  <span className="font-semibold">{report.compensation.extraAdmissions} × ₹1,500</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-600">Incentive Earned</span>
                  <span className="font-semibold text-green-600">₹{report.compensation.incentiveEarned.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-3 bg-primary-50 px-3 rounded-lg">
                  <span className="font-bold text-primary-800">Total Payout</span>
                  <span className="font-bold text-xl text-primary-700">₹{report.compensation.totalPayout.toLocaleString()}</span>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-5 flex flex-col justify-center items-center text-center">
                <div className="text-5xl font-black text-primary-700">
                  {report.targetCompletionPct}%
                </div>
                <div className="text-gray-500 text-sm mt-2">Target Completed</div>
                <div className="text-gray-400 text-xs mt-1">{report.completed} of {report.target} admissions</div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
