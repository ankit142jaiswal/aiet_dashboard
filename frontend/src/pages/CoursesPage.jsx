import { useEffect, useState } from 'react';
import { getCourses } from '../services/api';

const instituteColors = {
  AIET: 'bg-blue-100 text-blue-700',
  NSDPI: 'bg-orange-100 text-orange-700',
};

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [instituteFilter, setInstituteFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    getCourses(instituteFilter ? { institute: instituteFilter } : {})
      .then((r) => setCourses(r.data))
      .finally(() => setLoading(false));
  }, [instituteFilter]);

  const categories = [...new Set(courses.map((c) => c.category))].sort();

  const filtered = courses.filter((c) => {
    const matchCat = !categoryFilter || c.category === categoryFilter;
    const matchSearch = !search || c.courseName.toLowerCase().includes(search.toLowerCase()) || c.courseCode?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const grouped = filtered.reduce((acc, c) => {
    const key = c.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(c);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Course Catalog</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Institute</label>
          <div className="flex gap-2">
            {['', 'AIET', 'NSDPI'].map((v) => (
              <button
                key={v}
                onClick={() => { setInstituteFilter(v); setCategoryFilter(''); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${instituteFilter === v ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
              >
                {v || 'All'}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
          <select className="input w-52" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-48">
          <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
          <input className="input" placeholder="Search by name or code…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-sm text-gray-500">
        <span>Showing <strong className="text-gray-900">{filtered.length}</strong> courses</span>
        <span>·</span>
        <span>AIET: <strong className="text-blue-600">{filtered.filter((c) => c.institute === 'AIET').length}</strong></span>
        <span>NSDPI: <strong className="text-orange-600">{filtered.filter((c) => c.institute === 'NSDPI').length}</strong></span>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="card p-0 overflow-hidden">
              <div className="bg-gray-50 px-5 py-3 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">{category} <span className="text-gray-400 font-normal text-sm">({items.length} courses)</span></h2>
              </div>
              <div className="divide-y divide-gray-50">
                {items.map((course) => (
                  <div key={course._id} className="px-5 py-4 flex items-start justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${instituteColors[course.institute]}`}>
                          {course.institute}
                        </span>
                        {course.courseCode && (
                          <span className="text-xs text-gray-400 font-mono">{course.courseCode}</span>
                        )}
                      </div>
                      <div className="font-medium text-gray-900 text-sm">{course.courseName}</div>
                      {course.duration && (
                        <div className="text-xs text-gray-400 mt-0.5">⏱ {course.duration}</div>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <div className="font-semibold text-gray-900 text-sm">₹{course.baseFee?.toLocaleString()}</div>
                      <div className="text-xs text-gray-400">base fee</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-400">No courses found for the selected filters.</div>
          )}
        </div>
      )}
    </div>
  );
}
