import { useEffect, useState } from 'react';
import { getExecutiveReport } from '../services/api';
import StatsCard from '../components/StatsCard';
import ProgressBar from '../components/ProgressBar';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#f43f5e', '#06b6d4'];

export default function ExecutiveReportPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getExecutiveReport(month)
      .then((r) => setReport(r.data))
      .catch(() => setError('Failed to load executive report.'))
      .finally(() => setLoading(false));
  }, [month]);

  const barData = (report?.fieldOfficers || []).map((fo) => ({
    name: fo.fieldOfficerName?.split(' ').slice(0, 2).join(' ') || 'N/A',
    Admissions: fo.verifiedAdmissions,
    Target: fo.monthlyTarget,
    Revenue: Math.round((fo.totalRevenue || 0) / 1000),
  }));

  const pieData = (report?.fieldOfficers || [])
    .filter((fo) => fo.verifiedAdmissions > 0)
    .map((fo) => ({
      name: fo.fieldOfficerName?.split(' ')[0] || 'N/A',
      value: fo.verifiedAdmissions,
    }));

  const totalTarget = (report?.fieldOfficers || []).reduce((s, fo) => s + (fo.monthlyTarget || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Executive Report</h1>
        <div>
          <input type="month" className="input w-40" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </div>

      {loading && <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>}
      {error && <div className="text-red-500 text-center py-8">{error}</div>}

      {report && !loading && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Total Admissions" value={report.grandTotalAdmissions} icon="🎓" color="blue" />
            <StatsCard title="Total Revenue" value={`₹${(report.grandTotalRevenue / 100000).toFixed(2)}L`} icon="💰" color="green" />
            <StatsCard title="Overall Target" value={totalTarget} subtitle="combined FO targets" icon="🎯" color="purple" />
            <StatsCard
              title="Overall Progress"
              value={`${totalTarget > 0 ? Math.round((report.grandTotalAdmissions / totalTarget) * 100) : 0}%`}
              icon="📊"
              color="orange"
            />
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Organisation-wide Target Progress</h2>
            <ProgressBar
              label="All Field Officers Combined"
              value={report.grandTotalAdmissions}
              max={totalTarget}
              showAmount
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Admissions vs Target by Field Officer</h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Admissions" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Target" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-4">Admission Share by Field Officer</h2>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No verified admissions this month</div>
              )}
            </div>
          </div>

          {/* Field Officer Table */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Field Officer Summary</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['Field Officer', 'Target', 'Admissions', 'Revenue', 'Progress'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(report.fieldOfficers || []).map((fo) => {
                    const pct = fo.monthlyTarget > 0 ? Math.round((fo.verifiedAdmissions / fo.monthlyTarget) * 100) : 0;
                    return (
                      <tr key={fo.fieldOfficerId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{fo.fieldOfficerName || 'Unknown'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{fo.monthlyTarget}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-primary-700">{fo.verifiedAdmissions}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">₹{(fo.totalRevenue || 0).toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm w-40">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-100 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${pct >= 100 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-orange-400'}`}
                                style={{ width: `${Math.min(pct, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-gray-600 w-9">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">TOTAL</td>
                    <td className="px-4 py-3 text-sm font-bold">{totalTarget}</td>
                    <td className="px-4 py-3 text-sm font-bold text-primary-700">{report.grandTotalAdmissions}</td>
                    <td className="px-4 py-3 text-sm font-bold">₹{(report.grandTotalRevenue || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm font-bold text-primary-600">
                      {totalTarget > 0 ? Math.round((report.grandTotalAdmissions / totalTarget) * 100) : 0}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
