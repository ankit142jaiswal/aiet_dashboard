import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDashboard } from '../services/api';
import StatsCard from '../components/StatsCard';
import ProgressBar from '../components/ProgressBar';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
      </div>
    );
  }
  if (error) return <div className="text-center py-16 text-red-500">{error}</div>;
  if (!data) return null;

  // ── PRO Dashboard ──────────────────────────────────────────
  if (user?.role === 'PRO') {
    const { target, completed, aietAdmissions, nsdpiAdmissions, totalFeeCollected, compensation } = data;
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{data.month}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Admissions Done" value={completed} subtitle={`Target: ${target}`} icon="🎓" color="blue" />
          <StatsCard title="AIET Admissions" value={aietAdmissions} icon="🏫" color="purple" />
          <StatsCard title="NSDPI Admissions" value={nsdpiAdmissions} icon="🛠️" color="orange" />
          <StatsCard title="Fee Collected" value={`₹${totalFeeCollected.toLocaleString()}`} icon="💰" color="green" />
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Monthly Target Progress</h2>
          <ProgressBar label="Admissions" value={completed} max={target} showAmount />
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-6">Salary & Incentive Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="text-3xl mb-1">{compensation.baseSalaryUnlocked ? '✅' : '🔒'}</div>
              <div className="text-xs text-gray-500 mb-1">Base Salary</div>
              <div className="font-bold text-lg text-gray-900">₹{compensation.baseSalary.toLocaleString()}</div>
              <div className="text-xs text-gray-400">{compensation.baseSalaryUnlocked ? 'Unlocked' : 'Need 5 admissions'}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="text-3xl font-bold text-primary-600 mb-1">{compensation.extraAdmissions}</div>
              <div className="text-xs text-gray-500 mb-1">Extra Admissions</div>
              <div className="font-bold text-lg text-gray-900">above 5</div>
              <div className="text-xs text-gray-400">@₹1,500 each</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="text-3xl font-bold text-green-600 mb-1">₹{compensation.incentiveEarned.toLocaleString()}</div>
              <div className="text-xs text-gray-500 mb-1">Incentive</div>
              <div className="font-bold text-lg text-gray-900">Earned</div>
              <div className="text-xs text-gray-400">this month</div>
            </div>
            <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
              <div className="text-3xl font-bold text-primary-700 mb-1">₹{compensation.totalPayout.toLocaleString()}</div>
              <div className="text-xs text-primary-600 mb-1">Total Payout</div>
              <div className="font-bold text-lg text-primary-800">This Month</div>
              <div className="text-xs text-primary-400">base + incentive</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Field Officer Dashboard ────────────────────────────────
  if (user?.role === 'FIELD_OFFICER') {
    const { teamTarget, totalTeamAdmissions, aietTotal, nsdpiTotal, totalTeamRevenue, proBreakdown } = data;
    const chartData = (proBreakdown || []).map((p) => ({
      name: p.proName.split(' ')[0],
      AIET: p.aietCount,
      NSDPI: p.nsdpiCount,
      Total: p.admissionsDone,
    }));

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Field Officer Dashboard</h1>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{data.month}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Team Admissions" value={totalTeamAdmissions} subtitle={`Target: ${teamTarget}`} icon="👥" color="blue" />
          <StatsCard title="AIET" value={aietTotal} icon="🏫" color="purple" />
          <StatsCard title="NSDPI" value={nsdpiTotal} icon="🛠️" color="orange" />
          <StatsCard title="Team Revenue" value={`₹${totalTeamRevenue.toLocaleString()}`} icon="💰" color="green" />
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Team Target Progress</h2>
          <ProgressBar label="Team Admissions" value={totalTeamAdmissions} max={teamTarget} showAmount />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">PRO Performance Chart</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="AIET" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="NSDPI" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Individual PRO Targets</h2>
            <div className="space-y-4">
              {(proBreakdown || []).map((p) => (
                <ProgressBar
                  key={p.proId}
                  label={p.proName}
                  value={p.admissionsDone}
                  max={p.monthlyTarget}
                  showAmount
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Executive Dashboard (Head / Director) ─────────────────
  const { grandTotalAdmissions, grandTotalRevenue, fieldOfficers } = data;
  const chartData = (fieldOfficers || []).map((fo) => ({
    name: fo.fieldOfficerName?.split(' ')[0] || 'N/A',
    Admissions: fo.verifiedAdmissions,
    Target: fo.monthlyTarget,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Executive Dashboard</h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{data.month}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard title="Total Admissions" value={grandTotalAdmissions} icon="🎓" color="blue" />
        <StatsCard title="Total Revenue" value={`₹${(grandTotalRevenue / 100000).toFixed(2)}L`} icon="💰" color="green" />
        <StatsCard title="Active Field Officers" value={fieldOfficers?.length || 0} icon="👥" color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Field Officer Comparison</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Admissions" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Target" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Field Officer Target Progress</h2>
          <div className="space-y-4">
            {(fieldOfficers || []).map((fo) => (
              <ProgressBar
                key={fo.fieldOfficerId}
                label={fo.fieldOfficerName || 'Unknown'}
                value={fo.verifiedAdmissions}
                max={fo.monthlyTarget}
                showAmount
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
