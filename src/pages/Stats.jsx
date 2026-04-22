import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../services/api';
import './Stats.css';

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/entries/stats')
      .then(res => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Calculating stats...</div>;
  if (!stats) return null;

  const topGenres = Object.entries(stats.genreCounts || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const maxGenreCount = topGenres[0]?.[1] || 1;

  const byYearEntries = Object.entries(stats.byYear || {})
    .sort((a, b) => b[0] - a[0]);

  const maxYearCount = Math.max(...byYearEntries.map(e => e[1]), 1);

  return (
    <div>
      <Navbar />
      <div className="page">
        <h1 className="page-title">Your Stats</h1>

        {/* Main Stats */}
        <div className="stats-grid">
          <div className="stat-card big">
            <div className="stat-icon">🎬</div>
            <div className="stat-value">{stats.totalMovies}</div>
            <div className="stat-label">Movies Watched</div>
          </div>
          <div className="stat-card big">
            <div className="stat-icon">📺</div>
            <div className="stat-value">{stats.totalShows}</div>
            <div className="stat-label">Shows Watched</div>
          </div>
          <div className="stat-card big">
            <div className="stat-icon">▶</div>
            <div className="stat-value">{stats.totalWatching}</div>
            <div className="stat-label">Currently Watching</div>
          </div>
          <div className="stat-card big">
            <div className="stat-icon">♥</div>
            <div className="stat-value">{stats.avgRating || '—'}</div>
            <div className="stat-label">Avg Rating</div>
          </div>
          <div className="stat-card big">
            <div className="stat-icon">↺</div>
            <div className="stat-value">{stats.totalRewatches}</div>
            <div className="stat-label">Total Rewatches</div>
          </div>
          <div className="stat-card big">
            <div className="stat-icon">✖</div>
            <div className="stat-value">{stats.totalStopped}</div>
            <div className="stat-label">DNF</div>
          </div>
        </div>

        <div className="stats-bottom">
          {/* Genre Breakdown */}
          {topGenres.length > 0 && (
            <div className="stats-section">
              <h2 className="section-title">Top Genres</h2>
              <div className="genre-bars">
                {topGenres.map(([genre, count]) => (
                  <div key={genre} className="genre-bar-row">
                    <div className="genre-bar-label">{genre}</div>
                    <div className="genre-bar-track">
                      <div
                        className="genre-bar-fill"
                        style={{ width: `${(count / maxGenreCount) * 100}%` }}
                      />
                    </div>
                    <div className="genre-bar-count">{count}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* By Year */}
          {byYearEntries.length > 0 && (
            <div className="stats-section">
              <h2 className="section-title">Watched by Year</h2>
              <div className="year-bars">
                {byYearEntries.map(([year, count]) => (
                  <div key={year} className="year-bar-col">
                    <div className="year-bar-track">
                      <div
                        className="year-bar-fill"
                        style={{ height: `${(count / maxYearCount) * 100}%` }}
                      />
                    </div>
                    <div className="year-bar-count">{count}</div>
                    <div className="year-bar-label">{year}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}