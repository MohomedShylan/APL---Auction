
import React from 'react';
import './Summary.css';

export default function Summary({
  teams = [],
  setActiveTeamId,
  setCurrentView
}) {
  const safeTeams = Array.isArray(teams)
    ? teams.filter(Boolean).map((team) => ({
        ...team,
        id: team.id || '',
        name: team.name || 'Unnamed Team',
        color: team.color || '#C0C0C0',
        players: Array.isArray(team.players)
          ? team.players.filter(Boolean)
          : [],
        budget: Number.isFinite(Number(team.budget))
          ? Number(team.budget)
          : 0
      }))
    : [];

  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString('en-LK');
  };

  const openRoster = (teamId) => {
    if (typeof setActiveTeamId === 'function') {
      setActiveTeamId(teamId);
    }

    if (typeof setCurrentView === 'function') {
      setCurrentView('roster');
    }
  };

  return (
    <div className="summary-page">

      <header className="summary-header">
        <h1>Live Auction Summary</h1>
        <p>
          Current overview of all franchise budgets and squad capacities.
        </p>
      </header>

      <div className="summary-grid">

        {safeTeams.map((team) => {

          const playerCount = team.players.length;

          return (
            <div
              key={team.id}
              className="summary-card"
              style={{ borderTop: `4px solid ${team.color}` }}
            >

              <div className="summary-card-header">

                <div className="team-title-wrapper">

                  <img
                    src={`/logos/${team.id}.png`}
                    alt={`${team.name} Logo`}
                    className="team-summary-logo"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />

                  <h2 style={{ color: team.color }}>
                    {team.name}
                  </h2>

                </div>

                <span
                  className="status-badge"
                  style={{
                    backgroundColor: `${team.color}20`,
                    color: team.color,
                    border: `1px solid ${team.color}50`
                  }}
                >
                  {playerCount} / 8 Players
                </span>

              </div>

              <div className="summary-metrics">

                {team.id === 'gladiators' ? (

                  <div
                    className="metric-box"
                    style={{ marginBottom: '12px' }}
                  >
                    <span className="metric-label">
                      Purse Status
                    </span>

                    <span
                      className="metric-value"
                      style={{
                        fontSize: '1.2rem',
                        color: team.color,
                        marginTop: '4px'
                      }}
                    >
                      All Players Directly Signed
                    </span>
                  </div>

                ) : (

                  <div
                    className="metric-box"
                    style={{ marginBottom: '12px' }}
                  >
                    <span className="metric-label">
                      Remaining Purse
                    </span>

                    <span className="metric-value">
                      Rs. {formatCurrency(team.budget)}
                    </span>
                  </div>

                )}

              </div>

              <div className="summary-card-footer">

                <button
                  className="manage-shortcut-btn"
                  onClick={() => openRoster(team.id)}
                  style={{
                    borderColor: team.color,
                    color: team.color
                  }}
                >
                  View Full Squad →
                </button>

              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}
