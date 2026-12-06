import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function App() {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState([]);

  const fetchLinks = async () => {
    const res = await fetch(`${API}/links`);
    setLinks(await res.json());
  };   

  useEffect(() => {
    fetchLinks();
    const interval = setInterval(fetchLinks, 3000); // poll for click count updates
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch(`${API}/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    setUrl('');
    fetchLinks();
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>URL Shortener</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          style={{ width: '300px', marginRight: '0.5rem' }}
        />
        <button type="submit">Shorten</button>
      </form>

      <table style={{ marginTop: '2rem', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '0.5rem' }}>Short Link</th>
            <th style={{ textAlign: 'left', padding: '0.5rem' }}>Original URL</th>
            <th style={{ textAlign: 'left', padding: '0.5rem' }}>Clicks</th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => (
            <tr key={link._id}>
              <td style={{ padding: '0.5rem' }}>
                <a href={`${API}/${link.code}`} target="_blank" rel="noreferrer">
                  {API}/{link.code}
                </a>
              </td>
              <td style={{ padding: '0.5rem' }}>{link.originalUrl}</td>
              <td style={{ padding: '0.5rem' }}>{link.clicks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}