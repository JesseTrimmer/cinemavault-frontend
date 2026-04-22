import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { searchTMDB, getTMDBDetails, getPosterUrl } from '../services/tmdb';
import './AddEntry.css';

export default function AddEntry() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [people, setPeople] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    status: 'watched',
    stopReason: '',
    rating: 0,
    review: '',
    notes: '',
    favoriteCharacter: '',
    dateStarted: today,
    dateFinished: today,
    watchedWith: [],
    rewatch: false
  });

  useEffect(() => {
    API.get('/api/people').then(res => setPeople(res.data));
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoadingSearch(true);
    setResults([]);
    try {
      const data = await searchTMDB(query);
      setResults(data.filter(r => r.media_type === 'movie' || r.media_type === 'tv'));
    } catch (err) {
      setError('Search failed');
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleSelect = async (result) => {
    const type = result.media_type === 'tv' ? 'tv' : 'movie';
    const details = await getTMDBDetails(result.id, type);
    const cast = details.credits?.cast?.slice(0, 20) || [];
    setSelected({ ...details, media_type: type, cast });
    setResults([]);
    setQuery('');
  };

  const handleWatchedWith = (id) => {
    setForm(prev => ({
      ...prev,
      watchedWith: prev.watchedWith.includes(id)
        ? prev.watchedWith.filter(p => p !== id)
        : [...prev.watchedWith, id]
    }));
  };

  const handleSave = async () => {
    if (!selected) return setError('Please select a movie or show');
    setSaving(true);
    setError('');
    try {
      const type = selected.media_type === 'tv' ? 'show' : 'movie';
      const genres = selected.genres?.map(g => g.name) || [];
      const releaseYear = selected.release_date
        ? parseInt(selected.release_date.slice(0, 4))
        : selected.first_air_date
          ? parseInt(selected.first_air_date.slice(0, 4))
          : null;

      const payload = {
        tmdbId: selected.id,
        title: selected.title || selected.name,
        type,
        posterPath: selected.poster_path,
        backdropPath: selected.backdrop_path,
        genres,
        releaseYear,
        runtime: selected.runtime || null,
        status: form.status,
        stopReason: form.status === 'stopped' ? form.stopReason : undefined,
        rating: form.rating || undefined,
        review: form.review || undefined,
        notes: form.notes || undefined,
        favoriteCharacter: form.favoriteCharacter || undefined,
        dateStarted: form.status === 'watchlist' ? undefined : form.dateStarted,
        dateFinished: form.status === 'watchlist' ? undefined : form.dateFinished,
        watchedWith: form.watchedWith,
        rewatchCount: form.rewatch ? 1 : 0,
        rewatchDates: form.rewatch ? [new Date()] : []
      };

      await API.post('/api/entries', payload);
      navigate(form.status === 'watchlist' ? '/watchlist' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1 className="page-title">Add to Vault</h1>

        {error && <div className="form-error">{error}</div>}

        {/* Search */}
        {!selected && (
          <div className="search-section">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Search for a movie or show..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch} disabled={loadingSearch}>
                {loadingSearch ? '...' : 'Search'}
              </button>
            </div>
            {results.length > 0 && (
              <div className="search-results">
                {results.map(r => (
                  <div key={r.id} className="search-result" onClick={() => handleSelect(r)}>
                    {r.poster_path
                      ? <img src={getPosterUrl(r.poster_path)} alt={r.title || r.name} />
                      : <div className="no-poster-xs">🎬</div>
                    }
                    <div className="result-info">
                      <h4>{r.title || r.name}</h4>
                      <span>{r.media_type === 'tv' ? 'Show' : 'Movie'} · {r.release_date?.slice(0, 4) || r.first_air_date?.slice(0, 4)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Selected Movie/Show */}
        {selected && (
          <div className="add-form">
            <div className="selected-header">
              <img
                src={getPosterUrl(selected.poster_path)}
                alt={selected.title || selected.name}
                className="selected-poster"
              />
              <div className="selected-info">
                <h2>{selected.title || selected.name}</h2>
                <p className="selected-meta">
                  {selected.media_type === 'tv' ? 'Show' : 'Movie'} ·
                  {selected.release_date?.slice(0, 4) || selected.first_air_date?.slice(0, 4)} ·
                  {selected.genres?.map(g => g.name).join(', ')}
                </p>
                <p className="selected-overview">{selected.overview?.slice(0, 200)}...</p>
                <button className="change-btn" onClick={() => setSelected(null)}>Change</button>
              </div>
            </div>

            <div className="form-grid">
              {/* Status */}
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})}>
                  <option value="watched">Watched</option>
                  <option value="watching">Currently Watching</option>
                  <option value="stopped">Stopped Watching</option>
                  <option value="watchlist">Want to Watch</option>
                </select>
              </div>

              {form.status === 'stopped' && (
                <div className="form-group full">
                  <label>Why did you stop?</label>
                  <input
                    type="text"
                    placeholder="It got boring after season 2..."
                    value={form.stopReason}
                    onChange={(e) => setForm({...form, stopReason: e.target.value})}
                  />
                </div>
              )}

              {/* Rating - hide for watchlist */}
              {form.status !== 'watchlist' && (
                <div className="form-group">
                  <label>Rating</label>
                  <div className="heart-rating">
                    {[1,2,3,4,5].map(n => (
                      <button
                        key={n}
                        className={`heart-btn ${form.rating >= n ? 'filled' : ''}`}
                        onClick={() => setForm({...form, rating: n})}
                      >♥</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Favorite Character - hide for watchlist */}
              {form.status !== 'watchlist' && (
                <div className="form-group">
                  <label>Favorite Character</label>
                  <select
                    value={form.favoriteCharacter}
                    onChange={(e) => setForm({...form, favoriteCharacter: e.target.value})}
                  >
                    <option value="">Select character...</option>
                    {selected.cast?.map(c => (
                      <option key={c.id} value={c.character}>{c.character} ({c.name})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Dates - hide for watchlist */}
              {form.status !== 'watchlist' && (
                <>
                  <div className="form-group">
                    <label>Date Started</label>
                    <input
                      type="date"
                      value={form.dateStarted}
                      onChange={(e) => setForm({...form, dateStarted: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Date Finished</label>
                    <input
                      type="date"
                      value={form.dateFinished}
                      onChange={(e) => setForm({...form, dateFinished: e.target.value})}
                    />
                  </div>
                </>
              )}

              {/* Rewatch - hide for watchlist */}
              {form.status !== 'watchlist' && (
                <div className="form-group">
                  <label>Rewatch?</label>
                  <div className="toggle-row">
                    <button
                      className={`toggle-btn ${form.rewatch ? 'active' : ''}`}
                      onClick={() => setForm({...form, rewatch: !form.rewatch})}
                    >
                      {form.rewatch ? '↺ Yes, rewatch' : 'First time watch'}
                    </button>
                  </div>
                </div>
              )}

              {/* Watched With - hide for watchlist */}
              {form.status !== 'watchlist' && people.length > 0 && (
                <div className="form-group full">
                  <label>Watched With</label>
                  <div className="people-select">
                    {people.map(p => (
                      <button
                        key={p._id}
                        className={`person-btn ${form.watchedWith.includes(p._id) ? 'active' : ''}`}
                        onClick={() => handleWatchedWith(p._id)}
                      >
                        {p.emoji} {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Review - hide for watchlist */}
              {form.status !== 'watchlist' && (
                <div className="form-group full">
                  <label>Review</label>
                  <textarea
                    placeholder="What did you think?"
                    value={form.review}
                    onChange={(e) => setForm({...form, review: e.target.value})}
                    rows={3}
                  />
                </div>
              )}

              {/* Notes */}
              <div className="form-group full">
                <label>Notes</label>
                <textarea
                  placeholder="Any other thoughts, quotes, or memories..."
                  value={form.notes}
                  onChange={(e) => setForm({...form, notes: e.target.value})}
                  rows={3}
                />
              </div>
            </div>

            <button className="save-btn" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : form.status === 'watchlist' ? '+ Add to Watchlist' : '+ Save to Vault'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}