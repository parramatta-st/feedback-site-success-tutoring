
import { useEffect, useState } from 'react';
import { getPublicEnv, parseCampuses } from '../lib/env';
import { parseCSV } from '../lib/csv';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tutors, setTutors] = useState([]);
  const [tutorName, setTutorName] = useState('');
  const [tutorMode, setTutorMode] = useState('select');

  const [campusMap, setCampusMap] = useState({});
  const [campusKey, setCampusKey] = useState('');
  const [campusName, setCampusName] = useState('');
  const [campusLogo, setCampusLogo] = useState('');

  useEffect(() => {
    (async () => {
      const env = await getPublicEnv();
      const map = parseCampuses(env.NEXT_PUBLIC_CAMPUSES_JSON);
      setCampusMap(map);

      let key = localStorage.getItem('campus_key') || '';
      if (!map[key]) {
        setCampusName(env.NEXT_PUBLIC_CAMPUS_NAME || 'Lesson Feedback');
        setCampusLogo(env.NEXT_PUBLIC_CAMPUS_LOGO_URL || '');
      } else {
        setCampusName(map[key].name || 'Lesson Feedback');
        setCampusLogo(map[key].logo || '');
      }
      setCampusKey(key);

      const savedTutor = localStorage.getItem('tutor_name');
      if (savedTutor) setTutorName(savedTutor);

      // Load tutors for selected campus if known
      const url = (map[key]?.tutors) || env.NEXT_PUBLIC_TUTORS_CSV_URL;
      if (url) {
        try {
          const res = await fetch(url + (url.includes('?')?'&':'?') + 'cb=' + Date.now());
          const text = await res.text();
          const rows = parseCSV(text);
          const names = rows.map(r => (r.name || r.Name || r.tutor || r.Tutor || [r.firstName, r.lastName].filter(Boolean).join(' '))).filter(Boolean);
          names.sort((a,b)=>a.localeCompare(b));
          setTutors(names);
        } catch {}
      }
    })();
  }, []);

  async function onCampusChange(nextKey) {
    setCampusKey(nextKey);
    localStorage.setItem('campus_key', nextKey);
    const conf = campusMap[nextKey];
    setCampusName(conf?.name || 'Lesson Feedback');
    setCampusLogo(conf?.logo || '');
    // reload tutor list
    setTutors([]); setTutorName('');
    if (conf?.tutors) {
      try {
        const res = await fetch(conf.tutors + (conf.tutors.includes('?')?'&':'?') + 'cb=' + Date.now());
        const text = await res.text();
        const rows = parseCSV(text);
        const names = rows.map(r => (r.name || r.Name || r.tutor || r.Tutor || [r.firstName, r.lastName].filter(Boolean).join(' '))).filter(Boolean);
        names.sort((a,b)=>a.localeCompare(b));
        setTutors(names);
      } catch {}
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ password, tutorName, campusKey }) });
      if (res.ok) {
        try { localStorage.setItem('tutor_name', tutorName || ''); } catch {}
        window.location.href = '/';
      } else {
        const data = await res.json().catch(()=>({}));
        setError(data.error || 'Login failed');
      }
    } finally { setLoading(false); }
  }

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="header" style={{ justifyContent: 'center' }}>
        <div className="brand">
          {(campusLogo && <img src={campusLogo} alt="Logo" onError={(e)=>{e.currentTarget.src='/logo.svg'}}/>) || (<img src="/logo.svg" alt="Logo"/>)}
          <div>
            <h1 style={{fontSize:22, fontWeight:800}} style={{marginTop:8}}>{campusName || 'Lesson Feedback'}</h1>
            <div className="small">Pick campus and your name to continue.</div>
          </div>
        </div>
      </div>
      <div className="card">
        <h3>Login</h3>
        <form onSubmit={onSubmit}>
          {Object.keys(campusMap).length > 0 && (
            <>
              <label>Campus</label>
              <select value={campusKey} onChange={e=>onCampusChange(e.target.value)} required>
                <option value="">Select campus…</option>
                {Object.entries(campusMap).map(([key, c]) => <option key={key} value={key}>{c.name || key}</option>)}
              </select>
              <div style={{height:8}}/>
            </>
          )}
          <label>Tutor</label>
          {tutors.length > 0 ? (
            <div style={{display:'flex', gap:8}}>
              <select value={tutorName} onChange={e=>setTutorName(e.target.value)} required style={{flex:1}}>
                <option value="">Select your name…</option>
                {tutors.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <button type="button" onClick={()=>setTutorMode(tutorMode==='select'?'manual':'select')}>{tutorMode==='select'?'Type':'Pick'}</button>
            </div>
          ) : (
            <input value={tutorName} onChange={e=>setTutorName(e.target.value)} placeholder="Your full name" required />
          )}
          <div style={{height:8}}/>
          <label>Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required />
          <div style={{ height: 8 }} />
          <button className="primary" disabled={loading}>{loading ? 'Checking…' : 'Login'}</button>
        </form>
        {error && <div className="error" style={{ marginTop: 10 }}>{error}</div>}
      </div>
    </div>
  );
}
