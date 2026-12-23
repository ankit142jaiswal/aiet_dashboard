import { useEffect, useState } from 'react';
import { getStudents, createStudent, updateStudent, deleteStudent, getCourses, getUsers } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Table from '../components/Table';

const SOURCE_LABELS = {
  PRO_REFERRED: '👤 PRO', FO_REFERRED: '👥 FO', WALK_IN: '🚶 Walk-in',
  ONLINE: '🌐 Online', CAMP: '⛺ Camp', OTHER: '📌 Other',
};
const STATUS_COLORS = {
  ENQUIRY: 'bg-blue-100 text-blue-700', COUNSELLED: 'bg-yellow-100 text-yellow-700',
  ENROLLED: 'bg-green-100 text-green-700', DROPPED: 'bg-gray-100 text-gray-500',
};
const EMPTY = {
  name: '', phone: '', email: '', address: '', gender: '', dateOfBirth: '',
  interestedCourseId: '', interestedCourseText: '',
  source: 'WALK_IN', proId: '', fieldOfficerId: '', status: 'ENQUIRY', notes: '',
};

export default function StudentsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [pros, setPros] = useState([]);
  const [fos, setFos] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const canManage = ['FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'].includes(user?.role);

  const load = () => {
    setLoading(true);
    const p = {};
    if (filterStatus) p.status = filterStatus;
    if (filterSource) p.source = filterSource;
    getStudents(p).then((r) => setStudents(r.data.students || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus, filterSource]);
  useEffect(() => {
    getCourses().then((r) => setCourses(r.data || []));
    if (canManage) {
      getUsers().then((r) => {
        const all = r.data || [];
        setPros(all.filter((u) => u.role === 'PRO'));
        setFos(all.filter((u) => u.role === 'FIELD_OFFICER'));
      });
    }
  }, []);

  const notify = (text) => { setMsg(text); setTimeout(() => setMsg(''), 4000); };

  const openCreate = () => {
    setEditItem(null);
    setForm({ ...EMPTY, source: user?.role === 'PRO' ? 'PRO_REFERRED' : 'WALK_IN' });
    setShowForm(true);
  };
  const openEdit = (s) => {
    setEditItem(s);
    setForm({
      name: s.name, phone: s.phone, email: s.email || '', address: s.address || '',
      gender: s.gender || '', dateOfBirth: s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '',
      interestedCourseId: s.interestedCourseId?._id || '',
      interestedCourseText: s.interestedCourseText || '',
      source: s.source, proId: s.proId?._id || '',
      fieldOfficerId: s.fieldOfficerId?._id || '',
      status: s.status, notes: s.notes || '',
    });
    setShowForm(true);
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = { ...form };
    ['interestedCourseId', 'proId', 'fieldOfficerId', 'email', 'dateOfBirth', 'gender']
      .forEach((k) => { if (!payload[k]) delete payload[k]; });
    try {
      editItem ? await updateStudent(editItem._id, payload) : await createStudent(payload);
      notify(editItem ? 'Student updated ✅' : 'Student registered ✅');
      setShowForm(false); setEditItem(null); load();
    } catch (err) {
      notify(err.response?.data?.error || 'Operation failed');
    } finally { setSubmitting(false); }
  };

  const handleDrop = async (id) => {
    if (!confirm('Mark as Dropped?')) return;
    await deleteStudent(id);
    notify('Marked as dropped.');
    load();
  };

  const columns = [
    { key: 'name', label: 'Student', render: (r) => (
      <div><div className="font-medium text-gray-900">{r.name}</div><div className="text-xs text-gray-400">{r.phone}</div></div>
    )},
    { key: 'course', label: 'Interested In', render: (r) => (
      <div>
        <div className="text-xs font-medium text-gray-800">{r.interestedCourseId?.courseName || r.interestedCourseText || '—'}</div>
        {r.interestedCourseId?.institute && <div className="text-xs text-gray-400">{r.interestedCourseId.institute}</div>}
      </div>
    )},
    { key: 'source', label: 'Source', render: (r) => <span className="text-xs font-medium text-gray-600">{SOURCE_LABELS[r.source] || r.source}</span> },
    { key: 'via', label: 'Via', render: (r) => (
      r.proId?.name ? <span className="text-xs">{r.proId.name} <span className="text-gray-400">(PRO)</span></span>
      : r.fieldOfficerId?.name ? <span className="text-xs">{r.fieldOfficerId.name} <span className="text-gray-400">(FO)</span></span>
      : <span className="text-xs text-gray-400">—</span>
    )},
    { key: 'status', label: 'Status', render: (r) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status]}`}>{r.status}</span>
    )},
    { key: 'createdAt', label: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN') },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(r)} className="text-xs text-primary-600 hover:text-primary-800 font-medium">Edit</button>
        {canManage && r.status !== 'DROPPED' && (
          <button onClick={() => handleDrop(r._id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Drop</button>
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students / Candidates</h1>
          <p className="text-sm text-gray-500 mt-0.5">Walk-in, PRO-referred, and FO-referred enquiries</p>
        </div>
        <button onClick={openCreate} className="btn-primary">+ Register Student</button>
      </div>

      {msg && <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg text-sm">{msg}</div>}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['', 'ENQUIRY', 'COUNSELLED', 'ENROLLED', 'DROPPED'].map((s) => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterStatus === s ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {s || 'All Status'}
          </button>
        ))}
        {['', 'PRO_REFERRED', 'FO_REFERRED', 'WALK_IN', 'ONLINE', 'CAMP'].map((s) => (
          <button key={s} onClick={() => setFilterSource(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterSource === s ? 'bg-aiet-gold text-primary-900' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {s ? SOURCE_LABELS[s] : 'All Sources'}
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="card border-primary-200">
          <h2 className="font-semibold text-gray-800 mb-4">{editItem ? 'Edit Student' : 'Register New Student'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input className="input" required value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
              <input className="input" required value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select className="input" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                <option value="">— Select —</option>
                <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              <input type="date" className="input" value={form.dateOfBirth} onChange={(e) => set('dateOfBirth', e.target.value)} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input className="input" value={form.address} onChange={(e) => set('address', e.target.value)} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Interested Course</label>
              <select className="input" value={form.interestedCourseId} onChange={(e) => set('interestedCourseId', e.target.value)}>
                <option value="">Select from catalogue…</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.institute} — {c.courseName}</option>)}
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Course (free text)</label>
              <input className="input" placeholder="If not in catalogue" value={form.interestedCourseText} onChange={(e) => set('interestedCourseText', e.target.value)} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">How did they arrive? *</label>
              <select className="input" required value={form.source} onChange={(e) => set('source', e.target.value)}>
                <option value="WALK_IN">🚶 Walk-in</option>
                <option value="PRO_REFERRED">👤 Referred by PRO</option>
                <option value="FO_REFERRED">👥 Referred by Field Officer</option>
                <option value="ONLINE">🌐 Online enquiry</option>
                <option value="CAMP">⛺ Camp / Event</option>
                <option value="OTHER">📌 Other</option>
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="ENQUIRY">Enquiry</option><option value="COUNSELLED">Counselled</option>
                <option value="ENROLLED">Enrolled</option><option value="DROPPED">Dropped</option>
              </select></div>
            {form.source === 'PRO_REFERRED' && user?.role !== 'PRO' && (
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Referring PRO *</label>
                <select className="input" required value={form.proId} onChange={(e) => set('proId', e.target.value)}>
                  <option value="">Select PRO…</option>
                  {pros.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
                <p className="text-xs text-gray-400 mt-1">FO resolved automatically from PRO's manager.</p>
              </div>
            )}
            {form.source === 'PRO_REFERRED' && user?.role === 'PRO' && (
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Referred by</label>
                <input className="input" disabled value={`${user.name} (you)`} /></div>
            )}
            {form.source === 'FO_REFERRED' && user?.role !== 'FIELD_OFFICER' && canManage && (
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Referring Field Officer *</label>
                <select className="input" required value={form.fieldOfficerId} onChange={(e) => set('fieldOfficerId', e.target.value)}>
                  <option value="">Select FO…</option>
                  {fos.map((fo) => <option key={fo._id} value={fo._id}>{fo.name}</option>)}
                </select></div>
            )}
            {form.source === 'FO_REFERRED' && user?.role === 'FIELD_OFFICER' && (
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Referred by</label>
                <input className="input" disabled value={`${user.name} (you)`} /></div>
            )}
            <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea className="input" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} /></div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Saving…' : editItem ? 'Update' : 'Register'}</button>
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditItem(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={students} loading={loading} emptyMessage="No students registered yet." />
      </div>
    </div>
  );
}
