import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getStudentDashboard } from '../services/api';
import StatsCard from '../components/StatsCard';
import ProgressBar from '../components/ProgressBar';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts';

const SOURCE_LABELS = {
  PRO_REFERRED: 'PRO Referred', FO_REFERRED: 'FO Referred',
  WALK_IN: 'Walk-in', ONLINE: 'Online', CAMP: 'Camp', OTHER: 'Other',
};
const SOURCE_COLORS  = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#6b7280'];
const STATUS_COLOR   = { ENQUIRY: '#3b82f6', COUNSELLED: '#f59e0b', ENROLLED: '#10b981', DROPPED: '#6b7280' };
const STATUS_BG      = { ENQUIRY: 'bg-blue-100 text-blue-700', COUNSELLED: 'bg-yellow-100 text-yellow-700', ENROLLED: 'bg-green-100 text-green-700', DROPPED: 'bg-gray-100 text-gray-500' };

// ── Shared: source pie + status pills ────────────────────────────────────────
function SourcePie({ bySource }) {
  const data = Object.entries(bySource).filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: SOURCE_LABELS[k], value: v }));
  if (!data.length) return <div className="flex items-center justify-center h-40 text-gray-400 text-sm">No data yet</div>;
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
          paddingAngle={3} dataKey="value">
          {data.map((_, i) => <Cell key={i} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />)}
        </Pie>
        <Tooltip />
        <Legend iconType="circle" iconSize={10} />
      </PieChart>
    </ResponsiveContainer>
  );
}

function StatusPills({ byStatus }) {
  return (
    <div className="grid grid-cols-2 gap-2 mt-2">
      {Object.entries(byStatus).map(([k, v]) => (
        <div key={k} className={`flex items-center justify-between rounded-lg px-3 py-2 ${STATUS_BG[k]}`}>
          <span className="text-xs font-medium">{k.charAt(0) + k.slice(1).toLowerCase()}</span>
          <span className="text-sm font-bold">{v}</span>
        </div>
      ))}
    </div>
  );
}

function RecentTable({ recent }) {
  if (!recent?.length) return <p className="text-sm text-gray-400 text-center py-6">No recent registrations.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-100">
        <thead className="bg-gray-50">
          <tr>
            {['Student', 'Interested In', 'Source', 'Via', 'Status', 'Date'].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-50">
          {recent.map((s) => (
            <tr key={s._id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm font-medium text-gray-900">
                {s.name}<div className="text-xs text-gray-400">{s.phone}</div>
              </td>
              <td className="px-4 py-3 text-xs text-gray-700">{s.interestedCourseId?.courseName || s.interestedCourseText || '—'}</td>
              <td className="px-4 py-3 text-xs text-gray-600">{SOURCE_LABELS[s.source] || s.source}</td>
              <td className="px-4 py-3 text-xs text-gray-600">
                {s.proId?.name ? `${s.proId.name} (PRO)` : s.fieldOfficerId?.name ? `${s.fieldOfficerId.name} (FO)` : '—'}
              </td>
              <td className="px-4 py-3">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BG[s.status]}`}>{s.status}</span>
              </td>
              <td className="px-4 py-3 text-xs text-gray-400">{new Date(s.createdAt).toLocaleDateString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TrendChart({ monthlyTrend }) {
  if (!monthlyTrend?.length) return null;
  return (
    <div className="card">
      <h2 className="font-semibold text-gray-800 mb-4">Monthly Trend (last 6 months)</h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={monthlyTrend}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="total"    name="Enquiries" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="enrolled" name="Enrolled"  fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── PRO view ─────────────────────────────────────────────────────────────────
function ProView({ data }) {
  const { total, byStatus, bySource, conversionRate, recent, monthlyTrend } = data;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Student Pipeline</h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Students I referred</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Referred"  value={total}             icon="🎒" color="blue"   />
        <StatsCard title="Enquiries"       value={byStatus.ENQUIRY}  icon="📋" color="purple" />
        <StatsCard title="Enrolled"        value={byStatus.ENROLLED} icon="🎓" color="green"  />
        <StatsCard title="Conversion"      value={`${conversionRate}%`} subtitle="enquiry → enrolled" icon="📈" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-2">Status Breakdown</h2>
          <StatusPills byStatus={byStatus} />
        </div>
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-2">Source Breakdown</h2>
          <SourcePie bySource={bySource} />
        </div>
      </div>

      <TrendChart monthlyTrend={monthlyTrend} />

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">Recent Registrations</h2>
        <RecentTable recent={recent} />
      </div>
    </div>
  );
}

// ── FO view ──────────────────────────────────────────────────────────────────
function FoView({ data }) {
  const { total, byStatus, bySource, conversionRate, proBreakdown, recent, monthlyTrend } = data;

  const chartData = (proBreakdown || []).map((p) => ({
    name: p.name?.split(' ')[0] || 'N/A',
    Enrolled: p.enrolled,
    Counselled: p.counselled,
    Enquiry: p.total - p.enrolled - p.counselled - p.dropped,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Student Pipeline — Field Officer</h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">My team's students</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Students"  value={total}             icon="🎒" color="blue"   />
        <StatsCard title="Enquiries"       value={byStatus.ENQUIRY}  icon="📋" color="purple" />
        <StatsCard title="Enrolled"        value={byStatus.ENROLLED} icon="🎓" color="green"  />
        <StatsCard title="Conversion"      value={`${conversionRate}%`} subtitle="enquiry → enrolled" icon="📈" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">PRO-wise Student Count</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip /><Legend />
                <Bar dataKey="Enrolled"   fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
                <Bar dataKey="Counselled" fill="#f59e0b" radius={[0, 0, 0, 0]} stackId="a" />
                <Bar dataKey="Enquiry"    fill="#3b82f6" radius={[0, 0, 4, 4]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-gray-400 text-center py-10">No PRO data yet.</p>}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Source Breakdown</h2>
          <SourcePie bySource={bySource} />
        </div>
      </div>

      {proBreakdown?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">PRO Conversion Progress</h2>
          <div className="space-y-4">
            {proBreakdown.map((p) => (
              <ProgressBar
                key={p.proId}
                label={`${p.name || 'Unknown'} (${p.total} students)`}
                value={p.enrolled}
                max={p.total || 1}
                color="green"
                showAmount={false}
                pct={p.total > 0 ? Math.round((p.enrolled / p.total) * 100) : 0}
              />
            ))}
          </div>
        </div>
      )}

      <TrendChart monthlyTrend={monthlyTrend} />

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">Recent Registrations</h2>
        <RecentTable recent={recent} />
      </div>
    </div>
  );
}

// ── Executive view (Head / Director) ─────────────────────────────────────────
function ExecutiveView({ data }) {
  const { total, byStatus, bySource, conversionRate, foBreakdown, recent, monthlyTrend } = data;

  const chartData = (foBreakdown || []).map((fo) => ({
    name: fo.name?.split(' ')[0] || 'N/A',
    Total: fo.total,
    Enrolled: fo.enrolled,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Student Pipeline — Executive View</h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">All students</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Students"  value={total}             icon="🎒" color="blue"   />
        <StatsCard title="Counselled"      value={byStatus.COUNSELLED} icon="💬" color="orange" />
        <StatsCard title="Enrolled"        value={byStatus.ENROLLED} icon="🎓" color="green"  />
        <StatsCard title="Conversion"      value={`${conversionRate}%`} subtitle="enquiry → enrolled" icon="📈" color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Field Officer Comparison</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip /><Legend />
                <Bar dataKey="Total"    fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Enrolled" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-gray-400 text-center py-10">No FO data yet.</p>}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Source Breakdown</h2>
          <SourcePie bySource={bySource} />
        </div>
      </div>

      {foBreakdown?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Field Officer Conversion Rates</h2>
          <div className="space-y-4">
            {foBreakdown.map((fo) => (
              <ProgressBar
                key={fo.foId}
                label={`${fo.name} — ${fo.total} students (${fo.walkIn} walk-in)`}
                value={fo.enrolled}
                max={fo.total || 1}
                color="green"
                showAmount={false}
                pct={fo.total > 0 ? Math.round((fo.enrolled / fo.total) * 100) : 0}
              />
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">Status Overview</h2>
        <StatusPills byStatus={byStatus} />
      </div>

      <TrendChart monthlyTrend={monthlyTrend} />

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">Recent Registrations</h2>
        <RecentTable recent={recent} />
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    getStudentDashboard()
      .then((r) => setData(r.data))
      .catch(() => setError('Failed to load student dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
    </div>
  );
  if (error) return <div className="text-center py-16 text-red-500">{error}</div>;
  if (!data)  return null;

  if (user?.role === 'PRO')           return <ProView       data={data} />;
  if (user?.role === 'FIELD_OFFICER') return <FoView        data={data} />;
  return                                     <ExecutiveView data={data} />;
}
