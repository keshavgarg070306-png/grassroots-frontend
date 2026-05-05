import Layout from '../components/Layout';
import '../components/Dashboard.css';

export default function Reports() {
  const reports = [
    { id: 1, title: 'National Combine — Delhi, IN', date: 'Oct 24, 2024', status: 'In Progress', type: 'Combine' },
    { id: 2, title: 'Regional Qualifiers — Mumbai, IN', date: 'Oct 28, 2024', status: 'Pending Review', type: 'Match' },
    { id: 3, title: 'Performance Audit — Q3', date: 'Sep 30, 2024', status: 'Completed', type: 'Analysis' },
  ];

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.25rem' }}>Scouting Reports</h1>
          <p style={{ color: 'var(--gr-text2)', fontSize: '0.9rem' }}>Comprehensive performance analysis and combine results.</p>
        </div>
        <button className="btn-gr">Generate New Report</button>
      </div>

      <div className="panel">
        <table className="gr-table">
          <thead>
            <tr>
              <th>Report Title</th>
              <th>Date</th>
              <th>Type</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td><span className="cell-bold">{r.title}</span></td>
                <td>{r.date}</td>
                <td>{r.type}</td>
                <td>
                  <span className={`gr-tag ${r.status === 'Completed' ? 'tag-green' : 'tag-gray'}`}>
                    {r.status}
                  </span>
                </td>
                <td>
                  <button className="btn-outline" style={{ padding: '0.3rem 0.75rem', fontSize: '0.7rem' }}>View PDF</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
