
import React from 'react';
import AirplaneIcon from './AirplaneIcon';
import './Roster.css';

export default function Roster({
  activeTeam,
  setCurrentView,
  handleDownloadPDF
}) {

  if (!activeTeam) {
    return (
      <div className="roster-page">
        <div className="empty-state">
          Please select a team to view its roster.
        </div>
      </div>
    );
  }

  const players = Array.isArray(activeTeam.players)
    ? activeTeam.players.filter(Boolean)
    : [];

  const teamColor = activeTeam.color || '#C0C0C0';

  const budget = Number.isFinite(Number(activeTeam.budget))
    ? Number(activeTeam.budget)
    : 0;

  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString('en-LK');
  };

  return (
    <div className="roster-page">

      <header className="roster-header">

        <button
          className="back-btn"
          onClick={() => setCurrentView('summary')}
        >
          ← Back to Summary
        </button>

        <div className="roster-header-content">

          <div>

            <h1 style={{ color: teamColor }}>
              Ambanpola {activeTeam.name || 'Team'} 
            </h1>

            <p className="roster-subtitle">
              Squad Capacity: {players.length} / 8 Players
            </p>

          </div>

          <div className="budget-highlight">

            {activeTeam.id === 'gladiators' ? (

              <span style={{ color: '#000' }}>
                All Players Directly Signed
              </span>

            ) : (

              `Remaining Purse: Rs. ${formatCurrency(budget)}`

            )}

          </div>

        </div>

      </header>

      <div className="roster-content">

        <div className="squad-card full-width-card">

          <table className="squad-table large-table">

            <thead>
              <tr>
                <th>Player ID</th>
                <th>Player Name</th>
                <th>Specialty Role</th>
                <th className="text-right">Purchase Price</th>
              </tr>
            </thead>

            <tbody>

              {players.length > 0 ? (

                players.map((player, index) => {

                  const isDirect =
                    player.isCaptain || player.isDirectSign;

                  const playerPrice = Number.isFinite(
                    Number(player.price)
                  )
                    ? Number(player.price)
                    : 0;

                  return (
                    <tr key={player.id ?? index}>

                      <td
                        className="id-col"
                        data-label="Player ID"
                      >
                        {isDirect ? 'DIR' : `#${player.id ?? '-'}`}
                      </td>

                      <td
                        className="name-col"
                        data-label="Player Name"
                      >

                        <strong style={{ color: teamColor }}>
                          {player.name || 'Unknown Player'}
                        </strong>

                        {player.isCaptain && (
                          <span
                            style={{
                              fontSize: '0.85rem',
                              marginLeft: '10px',
                              color: '#fbbf24'
                            }}
                          >
                            (Captain)
                          </span>
                        )}

                        {player.isDirectSign && !player.isCaptain && (
                          <span
                            style={{
                              fontSize: '0.85rem',
                              marginLeft: '10px',
                              color: '#fbbf24'
                            }}
                          >
                            (Direct)
                          </span>
                        )}

                        {player.isForeign && <AirplaneIcon />}

                      </td>

                      <td
                        className="role-col"
                        data-label="Specialty Role"
                      >
                        <span className="role-badge">
                          {player.role || 'Unknown'}
                        </span>
                      </td>

                      <td
                        className="price-col text-right"
                        data-label="Purchase Price"
                      >

                        {isDirect ? (

                          <span style={{ color: '#10b981' }}>
                            Direct Sign
                          </span>

                        ) : (

                          `Rs. ${formatCurrency(playerPrice)}`

                        )}

                      </td>

                    </tr>
                  );
                })

              ) : (

                <tr>
                  <td colSpan="4" className="text-center">
                    No players registered for this team yet.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

          {typeof handleDownloadPDF === 'function' && (
            <button
              onClick={handleDownloadPDF}
              className="manage-shortcut-btn"
              style={{
                marginTop: '24px',
                borderColor: teamColor,
                color: teamColor
              }}
            >
              Download Official Roster PDF
            </button>
          )}

        </div>

      </div>

    </div>
  );
}
