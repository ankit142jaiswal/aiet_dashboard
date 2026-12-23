import { useEffect, useState } from 'react';
import { getLeads, createLead, updateLead, deleteLead, getCourses } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Table from '../components/Table';

const statusColors = {
  HOT: 'bg-red-100 text-red-700',
  WARM: 'bg-orange-100 text-orange-700',
  COLD: 'bg-blue-100 text-blue-700',
  CONVERTED: 'bg-green-100 text-green-700',
  DROPPED: 'bg-gray-100 text-gray-500',
};

export default function LeadsPage() {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [form, setForm] = useState({ studentName: '', phone: '', email: '', status: 'COLD', source: 'WALK_IN', interestedCourse: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    getLeads(filterStatus ? { status: filterStatus } : {})
      .then((r) => setLeads(r.data.leads || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);
  useEffect(() => { getCourses().then((r) => setCourses(r.data)); }, []);

  const openEdit = (lead) => {
    setEditLead(lead);
    setForm({
      studentName: lead.studentName,
      phone: lead.phone,
      email: lead.email || '',
      status: lead.status,
      source: lead.source || 'OTHER',
      interestedCourse: lead.interestedCourse?._id || '',
      notes: lead.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this lead?')) return;
    await deleteLead(id);
    setMsg('Lead deleted.');
    load();
    setTimeout(() => setMsg(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editLead) {
        await updateLead(editLead._id, form);
        setMsg('Lead updated ✅');
      } else {
        await createLead(form);
        setMsg('Lead created ✅');
      }
      setShowForm(false);
      setEditLead(null);
      setForm({ studentName: '', phone: '', email: '', status: 'COLD', source: 'WALK_IN', interestedCourse: '', notes: '' });
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Operation failed');
    } finally {
      setSubmitting(false);
      setTimeout(() => setMsg(''), 4000);
    }
  };

  const columns = [
    { key: 'studentName', label: 'Student' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status', label: 'Status',
      render: (r) => <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status]}`}>{r.status}</span>,
    },
    { key: 'interestedCourse', label: 'Interested In', render: (r) => r.interestedCourse?.courseName || '—' },
    { key: 'assignedProId', label: 'Assigned PRO', render: (r) => r.assignedProId?.name || '—' },
    { key: 'source', label: 'Source', render: (r) => r.source?.replace('_', ' ') || '—' },
    {
      key: 'createdAt', label: 'Added',
      render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN'),
    },
    {
      key: 'actions', label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(r)} className="text-xs text-primary-600 hover:text-primary-800 font-medium">Edit</button>
          <button onClick={() => handleDelete(r._id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Leads Pipeline</h1>
        <button onClick={() => { setShowForm((v) => !v); setEditLead(null); }} className="btn-primary">
          {showForm && !editLead ? 'Close' : '+ New Lead'}
        </button>
      </div>

      {msg && <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg text-sm">{msg}</div>}

      {/* Summary badges */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: 'All', value: '' },
          { label: '🔥 HOT', value: 'HOT' },
          { label: '🌤 WARM', value: 'WARM' },
          { label: '❄️ COLD', value: 'COLD' },
          { label: '✅ Converted', value: 'CONVERTED' },
          { label: '❌ Dropped', value: 'DROPPED' },
        ].map((s) => (
          <button
            key={s.value}
            onClick={() => setFilterStatus(s.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterStatus === s.value ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">{editLead ? 'Edit Lead' : 'New Lead'}</h2>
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Email (optional)</label>
              <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {['COLD', 'WARM', 'HOT', 'CONVERTED', 'DROPPED'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Interested Course</label>
              <select className="input" value={form.interestedCourse} onChange={(e) => setForm({ ...form, interestedCourse: e.target.value })}>
                <option value="">Select course…</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.institute} — {c.courseName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <select className="input" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                {['WALK_IN', 'PHONE', 'REFERRAL', 'CAMP', 'ONLINE', 'OTHER'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Saving…' : editLead ? 'Update Lead' : 'Add Lead'}</button>
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditLead(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={leads} loading={loading} emptyMessage="No leads found." />
      </div>
    </div>
  );
}
