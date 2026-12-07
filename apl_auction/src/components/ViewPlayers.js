
import React, { useMemo, useState } from 'react';
import { MASTER_PLAYERS } from '../playersData';
import { FOREIGN_PLAYERS } from '../foreignPlayersData';
import './ViewPlayers.css';

const ViewPlayers = () => {
  const [activeCategory, setActiveCategory] = useState('local');

  // Combine player databases and remove duplicate IDs.
  const uniquePlayers = useMemo(() => {
    const allPlayers = [
      ...(Array.isArray(MASTER_PLAYERS) ? MASTER_PLAYERS : []),
      ...(Array.isArray(FOREIGN_PLAYERS) ? FOREIGN_PLAYERS : [])
    ];

    const sortedPlayers = [...allPlayers].sort(
      (a, b) => Number(a.id) - Number(b.id)
    );

    return Array.from(
      new Map(
        sortedPlayers.map((player) => [
          Number(player.id),
          player
        ])
      ).values()
    );
  }, []);

  // Filter players by category.
  const displayedPlayers = uniquePlayers.filter((player) => {
    if (activeCategory === 'overseas') {
      return player.isForeign === true;
    }

    return player.isForeign !== true;
  });

  // Player image path.
  const getImagePath = (id) => {
    const paddedId = String(id).padStart(2, '0');
    return `/player_image/${paddedId}.jpg`;
  };

  return (
    <div className="view-players-container">

      {/* PLAYER CATEGORY BUTTONS */}
      <div className="player-category-bar">

        <button
          className={`player-category-btn ${
            activeCategory === 'local' ? 'active' : ''
          }`}
          onClick={() => setActiveCategory('local')}
        >
          Local Players
          <span className="category-count">
            {uniquePlayers.filter(
              (player) => player.isForeign !== true
            ).length}
          </span>
        </button>

        <button
          className={`player-category-btn ${
            activeCategory === 'overseas' ? 'active' : ''
          }`}
          onClick={() => setActiveCategory('overseas')}
        >
          Overseas Players
          <span className="category-count">
            {uniquePlayers.filter(
              (player) => player.isForeign === true
            ).length}
          </span>
        </button>

      </div>

      {/* PLAYER GRID */}
      <div className="players-grid">

        {displayedPlayers.map((player) => (
          <div key={player.id} className="player-card">

            <div
              className="player-card-header"
              style={{ backgroundColor: '#0f172a' }}
            >
              <span className="player-id">
                #{String(player.id).padStart(2, '0')}
              </span>
            </div>

            <div className="player-card-body">

              <div className="player-image-wrapper">

                <img
                  src={getImagePath(player.id)}
                  alt={player.name}
                  className="player-photo"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';

                    const fallback = e.currentTarget.nextElementSibling;

                    if (fallback) {
                      fallback.style.display = 'flex';
                    }
                  }}
                />

                <div
                  className="player-avatar-fallback"
                  style={{ display: 'none' }}
                >
                  {player.name?.charAt(0) || '?'}
                </div>

              </div>

              <h3 className="player-name">
                {player.name}
                {player.isForeign && ' ✈️'}
              </h3>

              <p className="player-role">
                {player.role}
              </p>

            </div>

          </div>
        ))}

      </div>

      {/* EMPTY STATE */}
      {displayedPlayers.length === 0 && (
        <div className="players-empty-state">
          <h3>No players found</h3>
          <p>There are currently no players in this category.</p>
        </div>
      )}

    </div>
  );
};

export default ViewPlayers;
