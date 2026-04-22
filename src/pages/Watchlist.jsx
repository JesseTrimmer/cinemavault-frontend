import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { getPosterUrl } from '../services/tmdb';
import './Watchlist.css';

export default function Watchlist() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/entries')
      .then(res => {
        const watchlist = res.data.filter(e => e.status === 'watchlist');
        setEntries(watchlist);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading watchlist...</div>;

  return (
    <div>
      <Navbar />
      <div className="page">
        <div className="watchlist-header">
          <h1 className="page-title">Watchlist</h1>
          <Link to="/add" className="add-btn">+ Add to Queue</Link>
        </div>
        {entries.length === 0 ? (
          <div className="empty-state">
            <p>Your watchlist is empty. <Link to="/add">Add something to watch!</Link></p>
          </div>
        ) : (
          <div className="watchlist-grid">
            {entries.map(entry => (
              <Link to={`/entry/${entry._id}`} key={entry._id} className="watchlist-card">
                <div className="watchlist-poster">
                  {entry.posterPath
                    ? <img src={getPosterUrl(entry.posterPath)} alt={entry.title} />
                    : <div className="no-poster">🎬</div>
                  }
                </div>
                <div className="watchlist-info">
                  <h3>{entry.title}</h3>
                  <div className="watchlist-meta">
                    <span>{entry.releaseYear}</span>
                    <span>{entry.type}</span>
                  </div>
                  {entry.genres?.length > 0 && (
                    <div className="watchlist-genres">
                      {entry.genres.slice(0, 2).map(g => (
                        <span key={g} className="genre-tag">{g}</span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}