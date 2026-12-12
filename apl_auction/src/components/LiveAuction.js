import React, { useState, useEffect, useMemo } from 'react';
import './LiveAuction.css';

import { MASTER_PLAYERS } from '../playersData';
import { FOREIGN_PLAYERS } from '../foreignPlayersData';

const MAX_PLAYERS = 8;
const BASE_PRICE = 25000;

export default function LiveAuction({
  teams = [],
  unsoldPlayers = [],
  setUnsoldPlayers,
  setPlayerId,
  setCurrentView
}) {
  const [searchInput, setSearchInput] = useState('');
  const [activeDisplayId, setActiveDisplayId] = useState(null);
  const [error, setError] = useState('');
  const [imageAttempt, setImageAttempt] = useState(0);

  // Combine both player databases.
  const allPlayers = useMemo(() => {
    return [
      ...(Array.isArray(MASTER_PLAYERS) ? MASTER_PLAYERS : []),
      ...(Array.isArray(FOREIGN_PLAYERS) ? FOREIGN_PLAYERS : [])
    ];
  }, []);

  // Find the currently selected player.
  const activePlayer = useMemo(() => {
    if (activeDisplayId === null) return null;

    return (
      allPlayers.find(
        (player) => Number(player.id) === Number(activeDisplayId)
      ) || null
    );
  }, [activeDisplayId, allPlayers]);

  // Reset image search whenever a new player is selected.
  useEffect(() => {
    setImageAttempt(0);
  }, [activeDisplayId]);

  // --------------------------------------------------
  // TEAM BID & RESERVE CALCULATIONS (ALL 12 TEAMS)
  // --------------------------------------------------

  const teamBidStats = useMemo(() => {
    const safeTeams = Array.isArray(teams) ? teams.filter(Boolean) : [];

    return safeTeams.map((team) => {
      const players = Array.isArray(team.players)
        ? team.players.filter(Boolean)
        : [];
      const budget = Number.isFinite(Number(team.budget))
        ? Number(team.budget)
        : 0;

      const playerCount = players.length;
      const slotsLeft = Math.max(0, MAX_PLAYERS - playerCount);
      const isFull = slotsLeft === 0;

      // Reserve Rs. 25,000 for each remaining slot AFTER the current player
      const remainingSlotsAfterCurrent = Math.max(0, slotsLeft - 1);
      const reservedAmount = remainingSlotsAfterCurrent * BASE_PRICE;
      const maxAllowableBid = isFull
        ? 0
        : Math.max(0, budget - reservedAmount);

      return {
        id: team.id,
        name: team.name || 'Unnamed Team',
        color: team.color || '#fbbf24',
        budget,
        playerCount,
        slotsLeft,
        isFull,
        remainingSlotsAfterCurrent,
        reservedAmount,
        maxAllowableBid
      };
    });
  }, [teams]);

  // --------------------------------------------------
  // IMAGE FILE PATHS
  // --------------------------------------------------

  const imageCandidates = useMemo(() => {
    if (!activeDisplayId) return [];

    const id = String(activeDisplayId);
    const paddedId = id.padStart(2, '0');
    const extensions = ['jpeg', 'jpg', 'png', 'webp'];

    const filenames = [
      ...extensions.map((ext) => `${paddedId}.${ext}`),
      ...extensions.map((ext) => `${id}.${ext}`)
    ];

    return [
      ...new Set(
        filenames.map((filename) => `/player_image/${filename}`)
      )
    ];
  }, [activeDisplayId]);

  const currentImage = imageCandidates[imageAttempt] || null;

  // --------------------------------------------------
  // 1. SEARCH PLAYER
  // --------------------------------------------------

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter') return;

    e.preventDefault();

    const parsedId = Number(searchInput.trim());

    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setError('Please enter a valid Player ID.');
      setActiveDisplayId(null);
      return;
    }

    const player = allPlayers.find((p) => Number(p.id) === parsedId);

    if (!player) {
      setError('Player ID not found in database.');
      setActiveDisplayId(null);
      return;
    }

    setError('');
    setActiveDisplayId(parsedId);
    setSearchInput('');
  };

  // --------------------------------------------------
  // 2. SOLD PLAYER
  // --------------------------------------------------

  const handleSold = () => {
    if (activeDisplayId === null) return;

    if (typeof setPlayerId === 'function') {
      setPlayerId(String(activeDisplayId));
    }

    if (typeof setCurrentView === 'function') {
      setCurrentView('dashboard');
    }
  };

  // --------------------------------------------------
  // 3. UNSOLD PLAYER
  // --------------------------------------------------

  const handleUnsold = () => {
    if (!activePlayer) {
      setError('Player information could not be found.');
      return;
    }

    const safeTeams = Array.isArray(teams) ? teams : [];

    const isAlreadySold = safeTeams.some((team) => {
      const players = Array.isArray(team?.players) ? team.players : [];

      return players.some(
        (player) => Number(player?.id) === Number(activeDisplayId)
      );
    });

    if (isAlreadySold) {
      setError(`${activePlayer.name} has already been sold!`);
      return;
    }

    const safeUnsoldPlayers = Array.isArray(unsoldPlayers)
      ? unsoldPlayers
      : [];

    const isAlreadyUnsold = safeUnsoldPlayers.some(
      (player) => Number(player?.id) === Number(activeDisplayId)
    );

    if (isAlreadyUnsold) {
      setError(`${activePlayer.name} is already in the Unsold Pool.`);
      return;
    }

    if (typeof setUnsoldPlayers === 'function') {
      setUnsoldPlayers([...safeUnsoldPlayers, activePlayer]);
    }

    setError('');
    setActiveDisplayId(null);
    setImageAttempt(0);
  };

  // --------------------------------------------------
  // 4. IMAGE ERROR HANDLER
  // --------------------------------------------------

  const handleImageError = () => {
    setImageAttempt((previous) => previous + 1);
  };

  const formatCurrency = (amount) => {
    return (Number(amount) || 0).toLocaleString('en-LK');
  };

  // --------------------------------------------------
  // 5. PAGE DISPLAY (3/4 LEFT PLAYER | 1/4 RIGHT TEAMS)
  // --------------------------------------------------

  return (
    <div className="live-auction-page live-split-layout">
      {/* LEFT SECTION (3/4 WIDTH) - PLAYER PRESENTATION */}
      <div className="live-left-panel">
        {/* SEARCH HEADER */}
        <div className="live-search-header">
          <h2>LIVE PLAYER DISPLAY</h2>

          <div className="search-box">
            <input
              type="number"
              placeholder="Enter Player ID and press Enter..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          {error && <div className="live-error">{error}</div>}
        </div>

        {/* MAIN DISPLAY AREA */}
        <div className="live-display-area">
          {!activeDisplayId ? (
            <div className="live-empty-state">
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#334155"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>

              <p>Waiting for Player ID...</p>
            </div>
          ) : (
            <div className="live-player-card">
              {/* PLAYER IMAGE */}
              {currentImage ? (
                <img
                  key={currentImage}
                  src={currentImage}
                  alt={activePlayer?.name || `Player ${activeDisplayId}`}
                  className="presentation-image"
                  onError={handleImageError}
                />
              ) : (
                <div className="live-image-fallback">
                  <h2>IMAGE NOT FOUND</h2>
                  <p>Player ID: {activeDisplayId}</p>
                  <p>
                    Check the image filename and extension inside
                    public/player_image/.
                  </p>
                </div>
              )}

              {/* PLAYER INFORMATION */}
              {activePlayer && (
                <div className="live-player-info">
                  <h2>{activePlayer.name}</h2>
                  <p>Player ID: {activePlayer.id}</p>
                  <p>
                    {activePlayer.role || 'Player'}
                    {activePlayer.isForeign ? ' | Foreign Player' : ''}
                  </p>
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="live-action-buttons">
                <button className="live-btn sold-btn" onClick={handleSold}>
                  SOLD ✔
                </button>

                <button className="live-btn unsold-btn" onClick={handleUnsold}>
                  UNSOLD ✖
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SECTION (1/4 WIDTH) - ALL 12 TEAMS BID LIMITS */}
      <aside className="live-right-panel">
        <div className="live-teams-header">
          <h3>FRANCHISE BID LIMITS</h3>
          <span>Min. Rs. 25,000 / remaining slot</span>
        </div>

        <div className="live-teams-list">
          {teamBidStats.map((team) => (
            <div
              key={team.id}
              className={`live-team-limit-card ${
                team.isFull ? 'team-limit-full' : ''
              }`}
              style={{ borderLeft: `4px solid ${team.color}` }}
            >
              <div className="live-team-top-row">
                <div className="live-team-identity">
                  <img
                    src={`/logos/${team.id}.png`}
                    alt={`${team.name} Logo`}
                    className="live-team-mini-logo"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <span className="live-team-name" title={team.name}>
                    {team.name.replace(/^Ambanpola\s+/i, '')}
                  </span>
                </div>

                <span
                  className="live-team-slots-badge"
                  style={{
                    color: team.color,
                    borderColor: `${team.color}55`,
                    backgroundColor: `${team.color}18`
                  }}
                >
                  {team.playerCount}/{MAX_PLAYERS}
                </span>
              </div>

              <div className="live-team-max-bid-row">
                <span className="max-bid-label">MAX BID:</span>
                <span
                  className={`max-bid-value ${
                    team.isFull ? 'is-full-text' : ''
                  }`}
                >
                  {team.isFull
                    ? 'SQUAD FULL'
                    : `Rs. ${formatCurrency(team.maxAllowableBid)}`}
                </span>
              </div>

              <div className="live-team-sub-metrics">
                <span>Purse: Rs. {formatCurrency(team.budget)}</span>
                <span>
                  Reserve ({team.remainingSlotsAfterCurrent}): Rs.{' '}
                  {formatCurrency(team.reservedAmount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}