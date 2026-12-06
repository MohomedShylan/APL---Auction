
import React, { useState, useEffect, useMemo } from 'react';
import './LiveAuction.css';

import { MASTER_PLAYERS } from '../playersData';
import { FOREIGN_PLAYERS } from '../foreignPlayersData';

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

    return allPlayers.find(
      (player) => Number(player.id) === Number(activeDisplayId)
    ) || null;
  }, [activeDisplayId, allPlayers]);

  // Reset image search whenever a new player is selected.
  useEffect(() => {
    setImageAttempt(0);
  }, [activeDisplayId]);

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
        filenames.map(
          (filename) => `/player_image/${filename}`
        )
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

    const player = allPlayers.find(
      (p) => Number(p.id) === parsedId
    );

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
      const players = Array.isArray(team?.players)
        ? team.players
        : [];

      return players.some(
        (player) =>
          Number(player?.id) === Number(activeDisplayId)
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
      (player) =>
        Number(player?.id) === Number(activeDisplayId)
    );

    if (isAlreadyUnsold) {
      setError(`${activePlayer.name} is already in the Unsold Pool.`);
      return;
    }

    if (typeof setUnsoldPlayers === 'function') {
      setUnsoldPlayers([
        ...safeUnsoldPlayers,
        activePlayer
      ]);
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

  // --------------------------------------------------
  // 5. PAGE DISPLAY
  // --------------------------------------------------

  return (
    <div className="live-auction-page">

      {/* SEARCH HEADER */}
      <div className="live-search-header">

        <h2>Live Player Display</h2>

        <div className="search-box">
          <input
            type="number"
            placeholder="Enter Player ID and press Enter..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {error && (
          <div className="live-error">
            {error}
          </div>
        )}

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
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="2"
                ry="2"
              />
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
                <p>
                  Player ID: {activeDisplayId}
                </p>
                <p>
                  Check the image filename and extension
                  inside public/player_image/.
                </p>
              </div>

            )}

            {/* PLAYER INFORMATION */}
            {activePlayer && (
              <div className="live-player-info">
                <h2>{activePlayer.name}</h2>

                <p>
                  Player ID: {activePlayer.id}
                </p>

                <p>
                  {activePlayer.role || 'Player'}
                  {activePlayer.isForeign ? ' | Foreign Player' : ''}
                </p>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="live-action-buttons">

              <button
                className="live-btn sold-btn"
                onClick={handleSold}
              >
                SOLD ✔
              </button>

              <button
                className="live-btn unsold-btn"
                onClick={handleUnsold}
              >
                UNSOLD ✖
              </button>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}
