
import React from 'react';
import AirplaneIcon from './AirplaneIcon';
import './Dashboard.css';

export default function Dashboard({
  teams = [],
  activeTeamId,
  activeTeam,
  handleSwitchTeam,
  playerId,
  setPlayerId,
  price,
  setPrice,
  error,
  setError,
  boostAmount,
  setBoostAmount,
  playerToSell,
  handleSellPlayer,
  handleMarkUnsold,
  handleIncreaseBudget,
  handleRemovePlayer,
  handleDownloadPDF
}) {

  // Safely normalize team data
  const safeTeams = Array.isArray(teams) ? teams : [];

  // Safely normalize active team data
  const safePlayers = Array.isArray(activeTeam?.players)
    ? activeTeam.players
    : [];

  const safeBudget = Number(activeTeam?.budget) || 0;
  const playerCount = safePlayers.length;
  const MAX_PLAYERS = 8;
  const isSquadFull = playerCount >= MAX_PLAYERS;

  const safeColor = activeTeam?.color || '#2563eb';

  // Safely format currency
  const formatCurrency = (amount) => {
    const value = Number(amount);
    return (Number.isFinite(value) ? value : 0).toLocaleString();
  };

  // Team selection screen
  if (!activeTeam) {
    return (
      <div className="auction-app">
        <aside className="sidebar">
          <h2 className="sidebar-title">Select Franchise</h2>

          <div className="team-list">
            {safeTeams.map((team) => {
              const players = Array.isArray(team?.players)
                ? team.players
                : [];

              return (
                <div
                  key={team.id}
                  className="team-item"
                  onClick={() => handleSwitchTeam(team.id)}
                >
                  <div className="team-item-header">
                    <div className="sidebar-team-title">
                      <img
                        src={`/logos/${team.id}.png`}
                        alt={`${team.name} Logo`}
                        className="sidebar-team-logo"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />

                      <h3>{team.name}</h3>
                    </div>

                    <span className="player-count">
                      {players.length}/{MAX_PLAYERS}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        <main className="main-panel">
          <div className="empty-state">
            Select a team from the sidebar.
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="auction-app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2 className="sidebar-title">
          Select Franchise
        </h2>

        <div className="team-list">

          {safeTeams.map((team) => {

            const players = Array.isArray(team?.players)
              ? team.players
              : [];

            const teamBudget = Number(team?.budget) || 0;

            return (
              <div
                key={team.id}
                className={`team-item ${
                  activeTeamId === team.id ? 'active-team' : ''
                } ${
                  players.length >= MAX_PLAYERS ? 'full-team' : ''
                }`}
                onClick={() => handleSwitchTeam(team.id)}
              >

                <div className="team-item-header">

                  <div className="sidebar-team-title">

                    <img
                      src={`/logos/${team.id}.png`}
                      alt={`${team.name} Logo`}
                      className="sidebar-team-logo"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />

                    <h3>{team.name}</h3>

                  </div>

                  <span className="player-count">
                    {players.length}/{MAX_PLAYERS}
                  </span>

                </div>

                <div className="team-item-budget">

                  {team.id === 'gladiators' ? (

                    <span style={{ color: team.color }}>
                      Directly Signed
                    </span>

                  ) : (

                    `Purse: Rs. ${formatCurrency(teamBudget)}`

                  )}

                </div>

              </div>
            );
          })}

        </div>

      </aside>

      {/* MAIN PANEL */}
      <main className="main-panel">

        <div className="dashboard">

          {/* DASHBOARD HEADER */}
          <header className="dashboard-header">

            <div className="dashboard-title-wrapper">

              <img
                src={`/logos/${activeTeam.id}.png`}
                alt={`${activeTeam.name} Logo`}
                className="dashboard-header-logo"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />

              <h1>
                {activeTeam.name} Management
              </h1>

            </div>

            <div
              className="budget-highlight"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                padding: '12px 24px'
              }}
            >

              {activeTeam.id === 'gladiators' ? (

                <span style={{ fontSize: '1.1rem', color: '#000' }}>
                  All Players Directly Signed
                </span>

              ) : (

                <span>
                  Remaining Purse: Rs. {formatCurrency(safeBudget)}
                </span>

              )}

            </div>

          </header>

          <div className="dashboard-grid">

            {/* LEFT COLUMN */}
            <div
              className="dashboard-forms-column"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '24px'
              }}
            >

              {/* SELL PLAYER FORM */}
              <div className="form-card">

                <h3>Record a Sold Player</h3>

                <form onSubmit={handleSellPlayer}>

                  <label>Player ID</label>

                  <input
                    type="number"
                    value={playerId ?? ''}
                    onChange={(e) => {
                      setPlayerId(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g. 1 or 201"
                    min="1"
                    max="300"
                    disabled={isSquadFull}
                  />

                  {playerToSell && (

                    <div className="player-preview">

                      Confirming:{' '}

                      <strong>
                        {playerToSell.name || 'Unknown Player'}
                      </strong>

                      {' '}({playerToSell.role || 'Unknown'})

                      {playerToSell.isForeign && <AirplaneIcon />}

                    </div>

                  )}

                  <label>Selling Price (Rs.)</label>

                  <input
                    type="number"
                    value={price ?? ''}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g. 35000"
                    min="25000"
                    disabled={isSquadFull}
                  />

                  {error && (
                    <div className="error-text">
                      {error}
                    </div>
                  )}

                  <div
                    className="action-buttons-row"
                    style={{
                      display: 'flex',
                      gap: '12px'
                    }}
                  >

                    <button
                      type="submit"
                      className="submit-btn"
                      disabled={isSquadFull}
                      style={{ flex: 2 }}
                    >
                      {isSquadFull
                        ? 'Squad Full'
                        : `Sell to ${activeTeam.name}`}
                    </button>

                    <button
                      type="button"
                      className="submit-btn"
                      onClick={handleMarkUnsold}
                      style={{
                        flex: 1,
                        background: 'transparent',
                        border: '2px solid #64748b',
                        color: '#cbd5e1'
                      }}
                    >
                      Pass (Unsold)
                    </button>

                  </div>

                </form>

              </div>

              {/* LOW FUNDS ALERT */}
              {safeBudget < 100000 &&
                activeTeam.id !== 'gladiators' && (

                <div
                  className="form-card"
                  style={{
                    border: '1px solid #fbbf24',
                    boxShadow: '0 0 15px rgba(251,191,36,0.1)'
                  }}
                >

                  <h3
                    style={{
                      color: '#fbbf24',
                      borderBottomColor: '#334155'
                    }}
                  >
                    ⚠️ Low Funds Alert
                  </h3>

                  <p
                    style={{
                      color: '#cbd5e1',
                      fontSize: '0.95rem',
                      marginBottom: '16px',
                      marginTop: '-8px'
                    }}
                  >
                    Purse is critically low (below Rs. 100,000).
                    You may inject emergency funds if approved.
                  </p>

                  <form onSubmit={handleIncreaseBudget}>

                    <label style={{ color: '#fbbf24' }}>
                      Amount to Add (Rs.)
                    </label>

                    <input
                      type="number"
                      value={boostAmount ?? ''}
                      onChange={(e) => setBoostAmount(e.target.value)}
                      placeholder="e.g. 50000"
                      min="1"
                      style={{ borderColor: '#d97706' }}
                    />

                    <button
                      type="submit"
                      className="submit-btn"
                      style={{
                        background: 'transparent',
                        border: '2px solid #fbbf24',
                        color: '#fbbf24'
                      }}
                    >
                      + Inject Funds
                    </button>

                  </form>

                </div>

              )}

            </div>

            {/* RIGHT COLUMN - SQUAD */}
            <div className="squad-card">

              <h3>
                Recent Signings ({playerCount}/{MAX_PLAYERS})
              </h3>

              <table className="squad-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th className="text-right">Price</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>

                <tbody>

                  {safePlayers.map((player, index) => {

                    const isRetained =
                      player?.isCaptain || player?.isDirectSign;

                    const playerPrice = Number(player?.price) || 0;

                    return (
                      <tr key={player?.id ?? index}>

                        <td
                          data-label="Player ID"
                          style={{ color: '#94a3b8' }}
                        >
                          {isRetained
                            ? 'DIR'
                            : `#${player?.id ?? 'N/A'}`}
                        </td>

                        <td data-label="Player Name">

                          <strong>
                            {player?.name || 'Unknown Player'}
                          </strong>

                          {player?.isCaptain && (
                            <span
                              style={{
                                fontSize: '0.75rem',
                                marginLeft: '8px',
                                color: '#fbbf24'
                              }}
                            >
                              (Captain)
                            </span>
                          )}

                          {player?.isDirectSign && !player?.isCaptain && (
                            <span
                              style={{
                                fontSize: '0.75rem',
                                marginLeft: '8px',
                                color: '#fbbf24'
                              }}
                            >
                              (Direct)
                            </span>
                          )}

                          {player?.isForeign && <AirplaneIcon />}

                        </td>

                        <td
                          data-label="Purchase Price"
                          className="text-right"
                        >

                          {isRetained ? (

                            <span style={{ color: '#10b981' }}>
                              Direct Sign
                            </span>

                          ) : (

                            `Rs. ${formatCurrency(playerPrice)}`

                          )}

                        </td>

                        <td
                          data-label="Action"
                          className="text-center"
                        >

                          {isRetained ? (

                            <span
                              style={{
                                color: '#64748b',
                                fontSize: '0.85rem'
                              }}
                            >
                              Retained
                            </span>

                          ) : (

                            <button
                              className="remove-btn"
                              onClick={() =>
                                handleRemovePlayer(
                                  activeTeam.id,
                                  player.id
                                )
                              }
                              title="Undo Sale"
                            >
                              Undo
                            </button>

                          )}

                        </td>

                      </tr>
                    );
                  })}

                  {safePlayers.length === 0 && (

                    <tr>
                      <td
                        colSpan="4"
                        style={{
                          textAlign: 'center',
                          color: '#94a3b8',
                          padding: '30px'
                        }}
                      >
                        No players registered yet.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

              {/* DOWNLOAD ROSTER PDF */}
              <button
                onClick={handleDownloadPDF}
                className="manage-shortcut-btn"
                style={{
                  marginTop: '24px',
                  borderColor: safeColor,
                  color: safeColor,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '10px'
                }}
              >

                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>

                Download Official Roster PDF

              </button>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}
