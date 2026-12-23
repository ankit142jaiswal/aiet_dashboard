import { useEffect, useState } from 'react';
import { getAdmissions, verifyAdmission, cancelAdmission, createAdmission, getCourses, getUsers } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Table from '../components/Table';

const statusBadge = (status) => {
  const map = {
    VERIFIED: 'badge-verified',
    PENDING: 'badge-pending',
    CANCELLED: 'badge-cancelled',
  };
  return <span className={map[status] || 'badge-pending'}>{status}</span>;
};

export default function AdmissionsPage() {
  const { user } = useAuth();
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [courses, setCourses] = useState([]);
  const [pros, setPros] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [form, setForm] = useState({ studentName: '', phone: '', courseId: '', proId: '', feePaid: '', totalFee: '', academicYear: '2026-27' });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    getAdmissions(filterStatus ? { status: filterStatus } : {})
      .then((r) => setAdmissions(r.data.admissions || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  useEffect(() => {
    getCourses().then((r) => setCourses(r.data));
    if (user?.role !== 'PRO') {
      getUsers().then((r) => setPros(r.data.filter((u) => u.role === 'PRO')));
    }
  }, []);

  const handleVerify = async (id) => {
    await verifyAdmission(id);
    setMsg('Admission verified ✅');
    load();
    setTimeout(() => setMsg(''), 3000);
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this admission?')) return;
    await cancelAdmission(id);
    setMsg('Admission cancelled.');
    load();
    setTimeout(() => setMsg(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createAdmission(form);
      setMsg('Admission created ✅');
      setShowForm(false);
      setForm({ studentName: '', phone: '', courseId: '', proId: '', feePaid: '', totalFee: '', academicYear: '2026-27' });
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to create admission');
    } finally {
      setSubmitting(false);
      setTimeout(() => setMsg(''), 4000);
    }
  };

  const columns = [
    { key: 'studentName', label: 'Student' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'courseId', label: 'Course',
      render: (r) => (
        <div>
          <div className="font-medium text-gray-900 text-xs">{r.courseId?.courseName}</div>
          <div className="text-xs text-gray-400">{r.courseId?.institute} · {r.courseId?.category}</div>
        </div>
      ),
    },
    { key: 'proId', label: 'PRO', render: (r) => r.proId?.name || '—' },
    { key: 'fieldOfficerId', label: 'Field Officer', render: (r) => r.fieldOfficerId?.name || '—' },
    { key: 'feePaid', label: 'Fee Paid', render: (r) => `₹${r.feePaid?.toLocaleString()}` },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    {
      key: 'actions', label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          {r.status === 'PENDING' && ['FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'].includes(user?.role) && (
            <button onClick={() => handleVerify(r._id)} className="text-xs text-green-600 hover:text-green-800 font-medium">Verify</button>
          )}
          {r.status !== 'CANCELLED' && ['FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'].includes(user?.role) && (
            <button onClick={() => handleCancel(r._id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Cancel</button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Admissions</h1>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary">
          {showForm ? 'Close Form' : '+ New Admission'}
        </button>
      </div>

      {msg && <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg text-sm">{msg}</div>}

      {/* New Admission Form */}
      {showForm && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">New Admission</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
              <input className="input" required value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
              <select className="input" required value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                <option value="">Select course…</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.institute} — {c.courseName}</option>
                ))}
              </select>
            </div>
            {user?.role !== 'PRO' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">PRO</label>
                <select className="input" required value={form.proId} onChange={(e) => setForm({ ...form, proId: e.target.value })}>
                  <option value="">Select PRO…</option>
                  {pros.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fee Paid (₹)</label>
              <input type="number" className="input" required value={form.feePaid} onChange={(e) => setForm({ ...form, feePaid: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Fee (₹)</label>
              <input type="number" className="input" value={form.totalFee} onChange={(e) => setForm({ ...form, totalFee: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
              <input className="input" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Saving…' : 'Save Admission'}</button>
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        {['', 'PENDING', 'VERIFIED', 'CANCELLED'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterStatus === s ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={admissions} loading={loading} emptyMessage="No admissions found." />
      </div>
    </div>
  );
}
