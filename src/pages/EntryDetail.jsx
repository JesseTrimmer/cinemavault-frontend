import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { getPosterUrl, getBackdropUrl } from '../services/tmdb';
import './EntryDetail.css';

export default function EntryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [people, setPeople] = useState([]);
  const [form, setForm] = useState({});
  const [seasonRatings, setSeasonRatings] = useState([]);
  const [cast, setCast] = useState([]);
  useEffect(() => {
    Promise.all([
      API.get(`/api/entries/${id}`),
      API.get('/api/people')
    ])
      .then(([entryRes, peopleRes]) => {
        setEntry(entryRes.data);
        setPeople(peopleRes.data);
        initForm(entryRes.data);
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const initForm = (e) => {
    setForm({
      status: e.status,
      stopReason: e.stopReason || '',
      rating: e.rating || 0,
      review: e.review || '',
      notes: e.notes || '',
      favoriteCharacter: e.favoriteCharacter || '',
      dateStarted: e.dateStarted ? e.dateStarted.slice(0, 10) : '',
      dateFinished: e.dateFinished ? e.dateFinished.slice(0, 10) : '',
      watchedWith: e.watchedWith?.map(p => p._id || p) || [],
    });
    setSeasonRatings(e.seasonRatings || []);
  };

  const handleDelete = async () => {
    if (!window.confirm('Remove this from your vault?')) return;
    setDeleting(true);
    await API.delete(`/api/entries/${id}`);
    navigate('/');
  };

  const handleWatchedWith = (pid) => {
    setForm(prev => ({
      ...prev,
      watchedWith: prev.watchedWith.includes(pid)
        ? prev.watchedWith.filter(p => p !== pid)
        : [...prev.watchedWith, pid]
    }));
  };

  const addSeason = () => {
    setSeasonRatings(prev => [...prev, { season: prev.length + 1, rating: 0 }]);
  };

  const updateSeasonRating = (index, rating) => {
    setSeasonRatings(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], rating };
      return updated;
    });
  };

  const removeSeason = (index) => {
    setSeasonRatings(prev => prev.filter((_, i) => i !== index));
  };

  const getAverageSeasonRating = () => {
    const rated = seasonRatings.filter(s => s.rating > 0);
    if (rated.length === 0) return form.rating;
    return Math.round(rated.reduce((acc, s) => acc + s.rating, 0) / rated.length);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const avgRating = entry.type === 'show' && seasonRatings.length > 0
        ? getAverageSeasonRating()
        : form.rating;

      const payload = {
        ...form,
        rating: avgRating,
        seasonRatings,
        dateFinished: form.status === 'watching' || form.status === 'watchlist'
          ? undefined
          : form.dateFinished || undefined,
        dateStarted: form.status === 'watchlist'
          ? undefined
          : form.dateStarted || undefined,
        stopReason: form.status === 'stopped' ? form.stopReason : undefined,
      };

      const res = await API.put(`/api/entries/${id}`, payload);
      setEntry(res.data);
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const hearts = (rating) => '♥'.repeat(rating) + '♡'.repeat(5 - rating);

  const formatDate = (date) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!entry) return null;

  return (
    <div>
      <Navbar />
      {entry.backdropPath && (
        <div className="backdrop" style={{
          backgroundImage: `url(${getBackdropUrl(entry.backdropPath)})`
        }} />
      )}
      <div className="page detail-page">
        <div className="detail-layout">
          {/* Left Column */}
          <div className="detail-left">
            <div className="detail-poster">
              {entry.posterPath
                ? <img src={getPosterUrl(entry.posterPath)} alt={entry.title} />
                : <div className="no-poster">🎬</div>
              }
            </div>
            <div className="detail-quick-info">
              <span className={`entry-status ${entry.status}`}>{entry.status}</span>
              {entry.rating > 0 && (
                <div className="detail-hearts">{hearts(entry.rating)}</div>
              )}
              {entry.rewatchCount > 0 && (
                <div className="rewatch-badge">↺ Rewatched {entry.rewatchCount}x</div>
              )}
            </div>
            <button
               className="edit-btn"
               onClick={async () => {
              if (!editing) {
              initForm(entry);
      // Fetch cast from TMDB when opening edit mode
              try {
              const type = entry.type === 'show' ? 'tv' : 'movie';
             const { getTMDBDetails } = await import('../services/tmdb');
            const details = await getTMDBDetails(entry.tmdbId, type);
            setCast(details.credits?.cast?.slice(0, 20) || []);
          } catch {
            setCast([]);
          }
    }
    setEditing(!editing);
  }}
>
  {editing ? '✕ Cancel Edit' : '✏ Edit Entry'}
</button>
          </div>

          {/* Right Column */}
          <div className="detail-right">
            <div className="detail-header">
              <h1 className="detail-title">{entry.title}</h1>
              <div className="detail-meta">
                <span className="detail-type">{entry.type}</span>
                {entry.releaseYear && <span>{entry.releaseYear}</span>}
                {entry.runtime && <span>{entry.runtime} min</span>}
              </div>
              {entry.genres?.length > 0 && (
                <div className="detail-genres">
                  {entry.genres.map(g => (
                    <span key={g} className="genre-tag">{g}</span>
                  ))}
                </div>
              )}
            </div>

            {/* VIEW MODE */}
            {!editing && (
              <div className="detail-grid">
                {entry.favoriteCharacter && (
                  <div className="detail-card">
                    <div className="detail-card-label">Favorite Character</div>
                    <div className="detail-card-value">⭐ {entry.favoriteCharacter}</div>
                  </div>
                )}
                {entry.dateStarted && (
                  <div className="detail-card">
                    <div className="detail-card-label">Date Started</div>
                    <div className="detail-card-value">{formatDate(entry.dateStarted)}</div>
                  </div>
                )}
                {entry.dateFinished && entry.status !== 'watching' && (
                  <div className="detail-card">
                    <div className="detail-card-label">Date Finished</div>
                    <div className="detail-card-value">{formatDate(entry.dateFinished)}</div>
                  </div>
                )}
                {entry.watchedWith?.length > 0 && (
                  <div className="detail-card">
                    <div className="detail-card-label">Watched With</div>
                    <div className="detail-card-value">
                      {entry.watchedWith.map(p => (
                        <span key={p._id}>{p.emoji} {p.name}</span>
                      ))}
                    </div>
                  </div>
                )}
                {entry.status === 'stopped' && entry.stopReason && (
                  <div className="detail-card full">
                    <div className="detail-card-label">Why Stopped</div>
                    <div className="detail-card-value">{entry.stopReason}</div>
                  </div>
                )}
                {entry.seasonRatings?.length > 0 && (
                  <div className="detail-card full">
                    <div className="detail-card-label">Season Ratings</div>
                    <div className="season-ratings-view">
                      {entry.seasonRatings.map((s, i) => (
                        <div key={i} className="season-rating-row">
                          <span className="season-label">Season {s.season}</span>
                          <span className="season-hearts">
                            {s.rating > 0 ? hearts(s.rating) : 'Not rated'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {entry.review && (
                  <div className="detail-card full">
                    <div className="detail-card-label">Review</div>
                    <div className="detail-card-value detail-text">{entry.review}</div>
                  </div>
                )}
                {entry.notes && (
                  <div className="detail-card full">
                    <div className="detail-card-label">Notes</div>
                    <div className="detail-card-value detail-text">{entry.notes}</div>
                  </div>
                )}
              </div>
            )}

            {/* EDIT MODE */}
            {editing && (
              <div className="edit-form">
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
                    <div className="form-group">
                      <label>Why did you stop?</label>
                      <input
                        type="text"
                        value={form.stopReason}
                        onChange={(e) => setForm({...form, stopReason: e.target.value})}
                        placeholder="It got boring after season 2..."
                      />
                    </div>
                  )}

                  {/* Overall Rating - only show for movies or shows without season ratings */}
                  {(entry.type === 'movie' || seasonRatings.length === 0) && form.status !== 'watchlist' && (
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

                  {/* Season Ratings for shows */}
                  {entry.type === 'show' && form.status !== 'watchlist' && (
                    <div className="form-group full">
                      <label>Season Ratings
                        {seasonRatings.length > 0 && (
                          <span className="avg-label"> — Avg: {getAverageSeasonRating()} ♥</span>
                        )}
                      </label>
                      <div className="season-ratings-edit">
                        {seasonRatings.map((s, i) => (
                          <div key={i} className="season-edit-row">
                            <span className="season-label">Season {s.season}</span>
                            <div className="heart-rating">
                              {[1,2,3,4,5].map(n => (
                                <button
                                  key={n}
                                  className={`heart-btn small ${s.rating >= n ? 'filled' : ''}`}
                                  onClick={() => updateSeasonRating(i, n)}
                                >♥</button>
                              ))}
                            </div>
                            <button className="remove-season" onClick={() => removeSeason(i)}>✕</button>
                          </div>
                        ))}
                        <button className="add-season-btn" onClick={addSeason}>
                          + Add Season
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Favorite Character */}
<div className="form-group">
  <label>Favorite Character</label>
  {cast.length > 0 ? (
    <select
      value={form.favoriteCharacter}
      onChange={(e) => setForm({...form, favoriteCharacter: e.target.value})}
    >
      <option value="">Select character...</option>
      {cast.map(c => (
        <option key={c.id} value={c.character}>{c.character} ({c.name})</option>
      ))}
    </select>
  ) : (
    <input
      type="text"
      value={form.favoriteCharacter}
      onChange={(e) => setForm({...form, favoriteCharacter: e.target.value})}
      placeholder="Character name..."
    />
  )}
</div>

                  {/* Date Started */}
                  {form.status !== 'watchlist' && (
                    <div className="form-group">
                      <label>Date Started</label>
                      <input
                        type="date"
                        value={form.dateStarted}
                        onChange={(e) => setForm({...form, dateStarted: e.target.value})}
                      />
                    </div>
                  )}

                  {/* Date Finished - only show when watched or stopped */}
                  {(form.status === 'watched' || form.status === 'stopped') && (
                    <div className="form-group">
                      <label>Date Finished</label>
                      <input
                        type="date"
                        value={form.dateFinished}
                        onChange={(e) => setForm({...form, dateFinished: e.target.value})}
                      />
                    </div>
                  )}

                  {/* Watched With */}
                  {people.length > 0 && (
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

                  {/* Review */}
                  {form.status !== 'watchlist' && (
                    <div className="form-group full">
                      <label>Review</label>
                      <textarea
                        value={form.review}
                        onChange={(e) => setForm({...form, review: e.target.value})}
                        placeholder="What did you think?"
                        rows={3}
                      />
                    </div>
                  )}

                  {/* Notes */}
                  <div className="form-group full">
                    <label>Notes</label>
                    <textarea
                      value={form.notes}
                      onChange={(e) => setForm({...form, notes: e.target.value})}
                      placeholder="Any other thoughts..."
                      rows={3}
                    />
                  </div>
                </div>

                <button className="save-btn" onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving...' : '✓ Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}