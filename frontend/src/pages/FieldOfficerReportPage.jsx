import { useEffect, useState } from 'react';
import { getFieldOfficerReport, getUsers } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatsCard from '../components/StatsCard';
import ProgressBar from '../components/ProgressBar';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function FieldOfficerReportPage() {
  const { user } = useAuth();
  const [foId, setFoId] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [report, setReport] = useState(null);
  const [fieldOfficers, setFieldOfficers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'FIELD_OFFICER') {
      setFoId(user._id);
    } else {
      getUsers().then((r) =>
        setFieldOfficers((r.data || []).filter((u) => u.role === 'FIELD_OFFICER'))
      );
    }
  }, [user]);

  useEffect(() => {
    const id = user?.role === 'FIELD_OFFICER' ? user._id : foId;
    if (!id) return;
    setLoading(true);
    setError('');
    getFieldOfficerReport(id, month)
      .then((r) => setReport(r.data))
      .catch(() => setError('Failed to load Field Officer report.'))
      .finally(() => setLoading(false));
  }, [foId, month, user]);

  const chartData = (report?.proBreakdown || []).map((p) => ({
    name: p.proName.split(' ')[0],
    AIET: p.aietCount,
    NSDPI: p.nsdpiCount,
    Total: p.admissionsDone,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Field Officer Report</h1>

      <div className="flex flex-wrap gap-4 items-end">
        {user?.role !== 'FIELD_OFFICER' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Field Officer</label>
            <select className="input w-56" value={foId} onChange={(e) => setFoId(e.target.value)}>
              <option value="">Choose Field Officer…</option>
              {fieldOfficers.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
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
            <StatsCard title="Team Admissions" value={report.totalTeamAdmissions} subtitle={`Target: ${report.teamTarget}`} icon="👥" color="blue" />
            <StatsCard title="AIET" value={report.aietTotal} icon="🏫" color="purple" />
            <StatsCard title="NSDPI" value={report.nsdpiTotal} icon="🛠️" color="orange" />
            <StatsCard title="Team Revenue" value={`₹${report.totalTeamRevenue?.toLocaleString()}`} icon="💰" color="green" />
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">
              Team Target — <span className="text-primary-600">{report.fieldOfficer?.name}</span>
            </h2>
            <ProgressBar
              label="Team Admissions"
              value={report.totalTeamAdmissions}
              max={report.teamTarget}
              showAmount
            />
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
              <h2 className="font-semibold text-gray-800 mb-4">Individual PRO Progress</h2>
              <div className="space-y-4">
                {(report.proBreakdown || []).map((p) => (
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

          {/* PRO Detail Table */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">PRO Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['PRO Name', 'Target', 'Done', 'AIET', 'NSDPI', 'Completion', 'Payout'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(report.proBreakdown || []).map((p) => {
                    const done = p.admissionsDone;
                    const pct = p.monthlyTarget > 0 ? Math.round((done / p.monthlyTarget) * 100) : 0;
                    const payout = done >= 5 ? 16500 + Math.max(0, done - 5) * 1500 : 0;
                    return (
                      <tr key={p.proId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{p.proName}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.monthlyTarget}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-primary-700">{done}</td>
                        <td className="px-4 py-3 text-sm text-blue-600">{p.aietCount}</td>
                        <td className="px-4 py-3 text-sm text-orange-600">{p.nsdpiCount}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`font-medium ${pct >= 100 ? 'text-green-600' : pct >= 50 ? 'text-blue-600' : 'text-red-500'}`}>{pct}%</span>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">₹{payout.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
