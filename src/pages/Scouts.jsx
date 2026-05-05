import Layout from '../components/Layout';
import '../components/Dashboard.css';

export default function Scouts() {
  const scouts = [
    { id: 1, name: 'Sarah Jenkins', agency: 'Global Talent Agency', region: 'Europe', verified: true, level: 'Senior' },
    { id: 2, name: 'Marco Vane', agency: 'Elite Performance', region: 'North America', verified: true, level: 'National' },
    { id: 3, name: 'David Henderson', agency: 'Freelance Scout', region: 'Asia', verified: false, level: 'Regional' },
  ];

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.25rem' }}>Scout Network</h1>
          <p style={{ color: 'var(--gr-text2)', fontSize: '0.9rem' }}>Connect with verified scouting professionals and agencies.</p>
        </div>
        <button className="btn-gr">+ New Inquiry</button>
      </div>

      <div className="panel">
        <table className="gr-table">
          <thead>
            <tr>
              <th>Scout</th>
              <th>Agency / Affiliation</th>
              <th>Region</th>
              <th>Level</th>
              <th>Verification</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {scouts.map((s) => (
              <tr key={s.id}>
                <td><span className="cell-bold">{s.name}</span></td>
                <td>{s.agency}</td>
                <td>{s.region}</td>
                <td><span className="gr-tag tag-gray">{s.level}</span></td>
                <td>
                  <span className={`gr-tag ${s.verified ? 'tag-green' : 'tag-gray'}`}>
                    {s.verified ? 'Verified' : 'Pending'}
                  </span>
                </td>
                <td>
                  <button className="btn-outline" style={{ padding: '0.3rem 0.75rem', fontSize: '0.7rem' }}>Contact</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
