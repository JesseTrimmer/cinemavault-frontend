import axios from 'axios';

const TMDB_KEY = import.meta.env.VITE_TMDB_KEY;
const TMDB_BASE = 'https://api.themoviedb.org/3';

export const searchTMDB = async (query) => {
  const response = await axios.get(`${TMDB_BASE}/search/multi`, {
    params: { api_key: TMDB_KEY, query, include_adult: false }
  });
  return response.data.results;
};

export const getTMDBDetails = async (id, type) => {
  const response = await axios.get(`${TMDB_BASE}/${type}/${id}`, {
    params: { api_key: TMDB_KEY, append_to_response: 'credits' }
  });
  return response.data;
};

export const getPosterUrl = (path) => {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/w500${path}`;
};

export const getBackdropUrl = (path) => {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/original${path}`;
};