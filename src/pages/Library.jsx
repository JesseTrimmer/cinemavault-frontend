import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { getPosterUrl } from '../services/tmdb';
import './Library.css';

export default function Library() {
  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [filter, setFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [entriesRes, statsRes] = await Promise.all([
        API.get('/api/entries'),
        API.get('/api/entries/stats')
      ]);
      setEntries(entriesRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = entries.filter(e => {
    if (filter === 'watchlist') return false;
    if (filter !== 'all' && e.status !== filter) return false;
    if (typeFilter !== 'all' && e.type !== typeFilter) return false;
    if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false;
    return e.status !== 'watchlist';
  });

  const hearts = (rating) => {
    return '♥'.repeat(rating) + '♡'.repeat(5 - rating);
  };

  if (loading) return <div className="loading">Loading vault...</div>;

  return (
    <div>
      <Navbar />
      <div className="page">
        {/* Mini Stats Bar */}
        {stats && (
          <div className="mini-stats">
            <div className="mini-stat">
              <span className="mini-stat-value">{stats.totalMovies}</span>
              <span className="mini-stat-label">Movies</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-value">{stats.totalShows}</span>
              <span className="mini-stat-label">Shows</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-value">{stats.totalWatching}</span>
              <span className="mini-stat-label">Watching</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-value">{stats.avgRating || '—'}</span>
              <span className="mini-stat-label">Avg Rating</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-value">{stats.totalRewatches}</span>
              <span className="mini-stat-label">Rewatches</span>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="library-controls">
          <input
            className="library-search"
            type="text"
            placeholder="Search your vault..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="library-filters">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="watched">Watched</option>
              <option value="watching">Watching</option>
              <option value="stopped">Stopped</option>
            </select>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="movie">Movies</option>
              <option value="show">Shows</option>
            </select>
          </div>
          <div className="view-toggle">
            <button
              className={view === 'grid' ? 'active' : ''}
              onClick={() => setView('grid')}
            >⊞ Grid</button>
            <button
              className={view === 'list' ? 'active' : ''}
              onClick={() => setView('list')}
            >≡ List</button>
          </div>
          <Link to="/add" className="add-btn">+ Add</Link>
        </div>

        {/* Grid View */}
        {view === 'grid' && (
          <div className="library-grid">
            {filtered.map(entry => (
              <Link to={`/entry/${entry._id}`} key={entry._id} className="entry-card">
                <div className="entry-poster">
                  {entry.posterPath
                    ? <img src={getPosterUrl(entry.posterPath)} alt={entry.title} />
                    : <div className="no-poster">🎬</div>
                  }
                  <div className="entry-overlay">
                    <span className={`entry-status ${entry.status}`}>{entry.status}</span>
                  </div>
                </div>
                <div className="entry-info">
                  <h3 className="entry-title">{entry.title}</h3>
                  <div className="entry-meta">
                    <span className="entry-year">{entry.releaseYear}</span>
                    <span className="entry-type">{entry.type}</span>
                  </div>
                  {entry.rating && (
                    <div className="entry-hearts">{hearts(entry.rating)}</div>
                  )}
                </div>
              </Link>
            ))}
            {filtered.length === 0 && (
              <div className="empty-state">
                <p>No entries found. <Link to="/add">Add your first one!</Link></p>
              </div>
            )}
          </div>
        )}

        {/* List View */}
        {view === 'list' && (
          <div className="library-list">
            {filtered.map(entry => (
              <Link to={`/entry/${entry._id}`} key={entry._id} className="list-item">
                <div className="list-poster">
                  {entry.posterPath
                    ? <img src={getPosterUrl(entry.posterPath)} alt={entry.title} />
                    : <div className="no-poster-sm">🎬</div>
                  }
                </div>
                <div className="list-info">
                  <h3>{entry.title}</h3>
                  <div className="list-meta">
                    <span>{entry.releaseYear}</span>
                    <span>{entry.type}</span>
                    <span className={`entry-status ${entry.status}`}>{entry.status}</span>
                  </div>
                </div>
                {entry.rating && (
                  <div className="list-hearts">{hearts(entry.rating)}</div>
                )}
              </Link>
            ))}
            {filtered.length === 0 && (
              <div className="empty-state">
                <p>No entries found. <Link to="/add">Add your first one!</Link></p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}