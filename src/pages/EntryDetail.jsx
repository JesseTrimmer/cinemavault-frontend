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

  useEffect(() => {
    API.get(`/api/entries/${id}`)
      .then(res => setEntry(res.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Remove this from your vault?')) return;
    setDeleting(true);
    await API.delete(`/api/entries/${id}`);
    navigate('/');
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
              {entry.rating && (
                <div className="detail-hearts">{hearts(entry.rating)}</div>
              )}
              {entry.rewatchCount > 0 && (
                <div className="rewatch-badge">↺ Rewatched {entry.rewatchCount}x</div>
              )}
            </div>
            <button className="delete-btn" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Removing...' : '🗑 Remove from Vault'}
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

              {entry.dateFinished && (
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
          </div>
        </div>
      </div>
    </div>
  );
}