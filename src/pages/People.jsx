import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../services/api';
import './People.css';

const EMOJIS = ['🎬', '🍿', '👾', '🎮', '🌙', '⭐', '🔥', '💜', '🎭', '🦋', '🌊', '🎵'];

export default function People() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎬');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPeople();
  }, []);

  const fetchPeople = async () => {
    const res = await API.get('/api/people');
    setPeople(res.data);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!name.trim()) return;
    setSaving(true);
    await API.post('/api/people', { name, emoji });
    setName('');
    setEmoji('🎬');
    setShowForm(false);
    setSaving(false);
    fetchPeople();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this person?')) return;
    await API.delete(`/api/people/${id}`);
    fetchPeople();
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <Navbar />
      <div className="page">
        <div className="people-header">
          <h1 className="page-title">Watch Buddies</h1>
          <button className="add-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Add Person'}
          </button>
        </div>

        {showForm && (
          <div className="people-form">
            <h3>Add a Watch Buddy</h3>
            <div className="emoji-picker">
              {EMOJIS.map(e => (
                <button
                  key={e}
                  className={`emoji-btn ${emoji === e ? 'active' : ''}`}
                  onClick={() => setEmoji(e)}
                >{e}</button>
              ))}
            </div>
            <div className="name-row">
              <span className="selected-emoji">{emoji}</span>
              <input
                type="text"
                placeholder="Their name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
              <button className="save-person-btn" onClick={handleAdd} disabled={saving}>
                {saving ? '...' : 'Add'}
              </button>
            </div>
          </div>
        )}

        {people.length === 0 ? (
          <div className="empty-state">
            <p>No watch buddies yet. Add the people you watch with!</p>
          </div>
        ) : (
          <div className="people-grid">
            {people.map(person => (
              <div key={person._id} className="person-card">
                <div className="person-emoji">{person.emoji}</div>
                <div className="person-name">{person.name}</div>
                <button className="remove-person" onClick={() => handleDelete(person._id)}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}