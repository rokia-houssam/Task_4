import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function AllPerks() {
  const [perks, setPerks] = useState([]); // always array
  const [searchQuery, setSearchQuery] = useState('');
  const [merchantFilter, setMerchantFilter] = useState('');
  const [uniqueMerchants, setUniqueMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // initial load
  useEffect(() => {
    loadAllPerks();
  }, []);

  // rebuild merchants when perks change
  useEffect(() => {
    const merchants = perks
      .map((perk) => perk.merchant)
      .filter((m) => m && m.trim());
    const unique = [...new Set(merchants)];
    setUniqueMerchants(unique);
  }, [perks]);

  // debounce auto-search
  useEffect(() => {
    const t = setTimeout(() => {
      loadAllPerks();
    }, 500);
    return () => clearTimeout(t);
  }, [searchQuery, merchantFilter]);

  async function loadAllPerks() {
    setError('');
    setLoading(true);
    try {
      const res = await api.get('/perks/all', {
        params: {
          search: searchQuery.trim() || undefined,
          merchant: merchantFilter.trim() || undefined,
        },
      });

      // support {perks: [...]} or just [...]
      const data = Array.isArray(res.data) ? res.data : res.data?.perks || [];
      setPerks(data);
    } catch (err) {
      console.error('Failed to load perks:', err);
      setError(err?.response?.data?.message || 'Failed to load perks');
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    loadAllPerks();
  }

  function handleReset() {
    setSearchQuery('');
    setMerchantFilter('');
  }

  const perkCount = Array.isArray(perks) ? perks.length : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">All Perks</h1>
        <div className="text-sm text-zinc-600">
          Showing {perkCount} perk{perkCount !== 1 ? 's' : ''}
        </div>
      </div>

      {/* filters */}
      <div className="card">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* search */}
            <div>
              <label
                htmlFor="perkSearch"
                className="block text-sm font-medium text-zinc-700 mb-2"
              >
                <span className="material-symbols-outlined text-sm align-middle">search</span>{' '}
                Search by Name
              </label>
              <input
                id="perkSearch"
                type="text"
                className="input"
                placeholder="Enter perk name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <p className="text-xs text-zinc-500 mt-1">
                Auto-searches as you type, or press Enter / click Search
              </p>
            </div>

            {/* merchant */}
            <div>
              <label
                htmlFor="merchantFilter"
                className="block text-sm font-medium text-zinc-700 mb-2"
              >
                <span className="material-symbols-outlined text-sm align-middle">store</span>{' '}
                Filter by Merchant
              </label>
              <select
                id="merchantFilter"
                className="input"
                value={merchantFilter}
                onChange={(e) => setMerchantFilter(e.target.value)}
              >
                <option value="">All Merchants</option>
                {uniqueMerchants.map((merchant) => (
                  <option key={merchant} value={merchant}>
                    {merchant}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* actions */}
          <div className="flex gap-3 items-center">
            <button
              type="submit"
              className="btn bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
            >
              <span className="material-symbols-outlined text-sm align-middle">search</span>{' '}
              Search Now
            </button>
            <button type="button" onClick={handleReset} className="btn">
              <span className="material-symbols-outlined text-sm align-middle">refresh</span>{' '}
              Reset Filters
            </button>

            {loading && (
              <div className="flex items-center gap-2 text-sm text-zinc-600">
                <span className="material-symbols-outlined text-sm animate-spin">
                  progress_activity
                </span>
                Searching...
              </div>
            )}
          </div>
        </form>
      </div>

      {/* error */}
      {error && (
        <div className="card border-red-200 bg-red-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-600">
              <span className="material-symbols-outlined">error</span>
              <p>{error}</p>
            </div>
            <button onClick={loadAllPerks} className="btn text-sm">
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {perks.map((perk) => (
          <Link
            to={`/perks/${perk._id}/view`}
            key={perk._id}
            className="card hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="font-semibold text-lg text-zinc-900 mb-2">{perk.title}</div>

            <div className="text-sm text-zinc-600 space-y-1">
              {perk.merchant && (
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">store</span>
                  {perk.merchant}
                </div>
              )}
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">category</span>
                <span className="capitalize">{perk.category}</span>
              </div>
              {perk.discountPercent > 0 && (
                <div className="flex items-center gap-1 text-green-600 font-semibold">
                  <span className="material-symbols-outlined text-xs">local_offer</span>
                  {perk.discountPercent}% OFF
                </div>
              )}
            </div>

            {perk.description && (
              <p className="mt-2 text-sm text-zinc-700 line-clamp-2">{perk.description}</p>
            )}

            {perk.createdBy && (
              <div className="mt-3 pt-3 border-t border-zinc-200 text-xs text-zinc-500">
                Created by:{' '}
                {perk.createdBy.name ||
                  perk.createdBy.email ||
                  (typeof perk.createdBy === 'string' ? perk.createdBy : 'Unknown')}
              </div>
            )}
          </Link>
        ))}

        {perkCount === 0 && !loading && (
          <div className="col-span-full text-center py-12 text-zinc-600">
            <span className="material-symbols-outlined text-5xl mb-4 block text-zinc-400">
              sentiment_dissatisfied
            </span>
            <p className="text-lg">No perks found.</p>
            <p className="text-sm mt-2">Try adjusting your search or filters.</p>
          </div>
        )}

        {loading && perkCount === 0 && (
          <div className="col-span-full text-center py-12 text-zinc-600">
            <span className="material-symbols-outlined text-5xl mb-4 block text-zinc-400 animate-spin">
              progress_activity
            </span>
            <p className="text-lg">Loading perks...</p>
          </div>
        )}
      </div>
    </div>
  );
}
