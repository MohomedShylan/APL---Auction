import React, { useState, useEffect, useMemo } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  useLocation
} from 'react-router-dom';

import { onAuthStateChanged, signOut } from 'firebase/auth';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import './App.css';

import { auth, db } from './firebase';
import {
  doc,
  onSnapshot,
  setDoc,
  updateDoc
} from 'firebase/firestore';

import { MASTER_PLAYERS } from './playersData';
import { TEAM_CAPTAINS } from './captainsData';
import { FOREIGN_PLAYERS } from './foreignPlayersData';

import Home from './components/Home';
import Dashboard from './components/Dashboard';
import ViewPlayers from './components/ViewPlayers';
import Summary from './components/Summary';
import Roster from './components/Roster';
import LiveAuction from './components/LiveAuction';
import UnsoldPlayers from './components/UnsoldPlayers';

import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';

// --------------------------------------------------
// 1. INITIAL TEAM DATA
// --------------------------------------------------

const INITIAL_TEAMS = [
  {
    id: 'falcons',
    name: 'Ambanpola Falcons',
    budget: 1000000,
    players: TEAM_CAPTAINS.falcons ? [TEAM_CAPTAINS.falcons] : [],
    color: '#2563eb'
  },
  {
    id: 'warriors',
    name: 'Ambanpola Warriors',
    budget: 1000000,
    players: TEAM_CAPTAINS.warriors ? [TEAM_CAPTAINS.warriors] : [],
    color: '#dc2626'
  },
  {
    id: 'panthers',
    name: 'Ambanpola Panthers',
    budget: 1000000,
    players: TEAM_CAPTAINS.panthers ? [TEAM_CAPTAINS.panthers] : [],
    color: '#10b981'
  },
  {
    id: 'kings',
    name: 'Ambanpola Kings',
    budget: 1000000,
    players: TEAM_CAPTAINS.kings ? [TEAM_CAPTAINS.kings] : [],
    color: '#f97316'
  },
  {
    id: 'titans',
    name: 'Ambanpola Titans',
    budget: 1000000,
    players: TEAM_CAPTAINS.titans ? [TEAM_CAPTAINS.titans] : [],
    color: '#8b5cf6'
  },
  {
    id: 'gladiators',
    name: 'Ambanpola Gladiators',
    budget: 1000000,
    players: TEAM_CAPTAINS.gladiators
      ? [{
          ...TEAM_CAPTAINS.gladiators,
          name: 'Master',
          isCaptain: true,
          isDirectSign: true
        }]
      : [],
    color: '#9f1239'
  },
  {
    id: 'sharks',
    name: 'Ambanpola Sharks',
    budget: 1000000,
    players: TEAM_CAPTAINS.sharks ? [TEAM_CAPTAINS.sharks] : [],
    color: '#0d9488'
  },
  {
    id: 'lions',
    name: 'Ambanpola Lions',
    budget: 1000000,
    players: TEAM_CAPTAINS.lions ? [TEAM_CAPTAINS.lions] : [],
    color: '#eab308'
  },
  {
    id: 'knight-riders',
    name: 'Ambanpola Knight Riders',
    budget: 1000000,
    players: TEAM_CAPTAINS.knightRiders
      ? [TEAM_CAPTAINS.knightRiders]
      : [],
    color: '#C0C0C0'
  },
  {
    id: 'fire-phoenix',
    name: 'Ambanpola Fire Phoenix',
    budget: 1000000,
    players: TEAM_CAPTAINS.firePhoenix
      ? [TEAM_CAPTAINS.firePhoenix]
      : [],
    color: '#B7FF00'
  },
  {
    id: 'empires',
    name: 'Ambanpola Empires',
    budget: 1000000,
    players: TEAM_CAPTAINS.empires
      ? [TEAM_CAPTAINS.empires]
      : [],
    color: '#2563EB'
  },
  {
    id: 'hurricanes',
    name: 'Ambanpola Hurricanes',
    budget: 1000000,
    players: TEAM_CAPTAINS.hurricanes
      ? [TEAM_CAPTAINS.hurricanes]
      : [],
    color: '#00D9FF'
  }
];

const NEW_TEAM_IDS = [
  'knight-riders',
  'fire-phoenix',
  'empires',
  'hurricanes'
];

// --------------------------------------------------
// 2. HELPER FUNCTIONS
// --------------------------------------------------

const normalizePlayer = (player) => {
  if (!player || typeof player !== 'object') {
    return null;
  }

  return {
    ...player,
    name: player.name || 'Unknown',
    role: player.role || 'Unknown',
    price: Number.isFinite(Number(player.price))
      ? Number(player.price)
      : 0
  };
};

const normalizeTeam = (team, index = 0) => {
  const safeTeam =
    team && typeof team === 'object' ? team : {};

  return {
    ...safeTeam,
    id: safeTeam.id || `team-${index}`,
    name: safeTeam.name || 'Unnamed Team',
    color: safeTeam.color || '#C0C0C0',
    budget: Number.isFinite(Number(safeTeam.budget))
      ? Number(safeTeam.budget)
      : 0,
    players: Array.isArray(safeTeam.players)
      ? safeTeam.players.map(normalizePlayer).filter(Boolean)
      : []
  };
};

const normalizeTeams = (teams) => {
  if (!Array.isArray(teams)) {
    return [];
  }

  return teams
    .filter(Boolean)
    .map((team, index) => normalizeTeam(team, index));
};

const normalizePlayerList = (players) => {
  if (!Array.isArray(players)) {
    return [];
  }

  return players.map(normalizePlayer).filter(Boolean);
};

// Find the Gladiators captain by the exact name Master.
const isMasterPlayer = (player) =>
  String(player?.name || '').trim().toLowerCase() === 'master';

// --------------------------------------------------
// 3. MAIN APPLICATION
// --------------------------------------------------

const AppContent = () => {
  const [teams, setTeams] = useState(() =>
    normalizeTeams(INITIAL_TEAMS)
  );

  const [unsoldPlayers, setUnsoldPlayers] = useState([]);
  const [news, setNews] = useState([]);

  const [activeTeamId, setActiveTeamId] = useState('falcons');

  const [playerId, setPlayerId] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');
  const [boostAmount, setBoostAmount] = useState('');

  const [user, setUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const auctionDocRef = useMemo(
    () => doc(db, 'auction', 'main'),
    []
  );

  // --------------------------------------------------
  // 4. FIREBASE AUTHENTICATION LISTENER
  // --------------------------------------------------

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // --------------------------------------------------
  // 5. FIRESTORE REAL-TIME SYNC
  // --------------------------------------------------

  useEffect(() => {
    const unsubscribe = onSnapshot(
      auctionDocRef,
      async (docSnap) => {
        try {
          if (docSnap.exists()) {
            const data = docSnap.data() || {};

            const savedTeams = normalizeTeams(data.teams);

            let teamsChanged = !Array.isArray(data.teams);

            // ------------------------------------------
            // ONE-TIME PURSE MIGRATION
            // ------------------------------------------

            const purseMigrationNeeded =
              data.purseUpdatedToOneMillion !== true &&
              Array.isArray(data.teams) &&
              data.teams.length > 0;

            if (purseMigrationNeeded) {
              savedTeams.forEach((team) => {
                const remainingBudget = Number(team.budget) || 0;

                const amountSpent = team.players.reduce(
                  (total, player) => {
                    if (player.isCaptain || player.isDirectSign) {
                      return total;
                    }

                    const playerPrice = Number(player.price);

                    return total + (
                      Number.isFinite(playerPrice) && playerPrice > 0
                        ? playerPrice
                        : 0
                    );
                  },
                  0
                );

                const estimatedStartingPurse =
                  remainingBudget + amountSpent;

                if (estimatedStartingPurse < 1000000) {
                  team.budget += 1000000 - estimatedStartingPurse;
                  teamsChanged = true;
                }
              });
            }

            // ------------------------------------------
            // NORMALIZE SAVED TEAMS
            // ------------------------------------------

            if (Array.isArray(data.teams)) {
              data.teams.forEach((savedTeam, index) => {
                const normalized = normalizeTeam(savedTeam, index);

                if (
                  !savedTeam ||
                  !savedTeam.id ||
                  !savedTeam.name ||
                  !savedTeam.color ||
                  !Array.isArray(savedTeam.players) ||
                  !Number.isFinite(Number(savedTeam.budget)) ||
                  normalized.players.length !==
                    (Array.isArray(savedTeam.players)
                      ? savedTeam.players.filter(Boolean).length
                      : 0)
                ) {
                  teamsChanged = true;
                }
              });
            }

            // ------------------------------------------
            // GLADIATORS: KEEP ONLY MASTER
            // ------------------------------------------

            const gladiatorsTeam = savedTeams.find(
              (team) => team.id === 'gladiators'
            );

            if (gladiatorsTeam) {
              const masterPlayer = gladiatorsTeam.players.find(
                isMasterPlayer
              );

              const initialMaster = INITIAL_TEAMS
                .find((team) => team.id === 'gladiators')
                ?.players.find(isMasterPlayer);

              const captainToKeep = masterPlayer || initialMaster;

              const updatedGladiatorsPlayers = captainToKeep
                ? [{
                    ...captainToKeep,
                    name: 'Master',
                    isCaptain: true,
                    isDirectSign: true
                  }]
                : [];

              const squadChanged =
                gladiatorsTeam.players.length !==
                  updatedGladiatorsPlayers.length ||
                (
                  captainToKeep &&
                  !gladiatorsTeam.players.some(
                    (player) =>
                      isMasterPlayer(player) &&
                      player.isCaptain === true
                  )
                );

              if (squadChanged) {
                gladiatorsTeam.players = updatedGladiatorsPlayers;
                teamsChanged = true;
              }
            }

            // ------------------------------------------
            // MERGE ALL INITIAL TEAMS
            // ------------------------------------------

            INITIAL_TEAMS.forEach((initialTeam) => {
              const existingIndex = savedTeams.findIndex(
                (team) => team.id === initialTeam.id
              );

              if (existingIndex === -1) {
                savedTeams.push(normalizeTeam(initialTeam));
                teamsChanged = true;
                return;
              }

              // Permanently synchronize the Falcons color with Firestore.
              if (
                initialTeam.id === 'falcons' &&
                savedTeams[existingIndex].color !== '#b326e6'
              ) {
                savedTeams[existingIndex] = {
                  ...savedTeams[existingIndex],
                  color: '#b326e6'
                };

                teamsChanged = true;
              }

              // Always synchronize the saved team name with INITIAL_TEAMS.
              // This prevents old names from returning after a page refresh.
              const existingSavedTeam = savedTeams[existingIndex];

              if (existingSavedTeam.name !== initialTeam.name) {
                savedTeams[existingIndex] = {
                  ...existingSavedTeam,
                  name: initialTeam.name
                };
                teamsChanged = true;
              }

              if (NEW_TEAM_IDS.includes(initialTeam.id)) {
                const existingTeam = savedTeams[existingIndex];
                const captain = initialTeam.players[0];

                let updatedPlayers = [
                  ...existingTeam.players
                ];

                if (captain && captain.id !== undefined) {
                  const captainExists = updatedPlayers.some(
                    (player) =>
                      player &&
                      String(player.id) === String(captain.id)
                  );

                  if (!captainExists) {
                    updatedPlayers = [
                      ...updatedPlayers,
                      normalizePlayer(captain)
                    ];
                  }
                }

                const updatedTeam = {
                  ...existingTeam,
                  name: initialTeam.name,
                  color: initialTeam.color,
                  players: updatedPlayers
                };

                const teamDetailsChanged =
                  existingTeam.name !== initialTeam.name ||
                  existingTeam.color !== initialTeam.color;

                const captainWasAdded =
                  updatedPlayers.length !==
                  existingTeam.players.length;

                if (teamDetailsChanged || captainWasAdded) {
                  savedTeams[existingIndex] = updatedTeam;
                  teamsChanged = true;
                }
              }
            });

            // Re-apply Gladiators cleanup after team merging.
            const finalGladiators = savedTeams.find(
              (team) => team.id === 'gladiators'
            );

            if (finalGladiators) {
              const master = finalGladiators.players.find(isMasterPlayer);

              finalGladiators.players = master
                ? [{
                    ...master,
                    name: 'Master',
                    isCaptain: true,
                    isDirectSign: true
                  }]
                : [];

              const originalGladiators = data.teams?.find(
                (team) => team?.id === 'gladiators'
              );

              const originalPlayers = Array.isArray(originalGladiators?.players)
                ? originalGladiators.players
                : [];

              if (
                originalPlayers.length !== finalGladiators.players.length ||
                originalPlayers.some((player) => !isMasterPlayer(player))
              ) {
                teamsChanged = true;
              }
            }

            // ------------------------------------------
            // SAVE NORMALIZED TEAMS
            // ------------------------------------------

            const finalTeams = normalizeTeams(savedTeams);

            setTeams(finalTeams);

            setUnsoldPlayers(
              normalizePlayerList(data.unsoldPlayers)
            );

            setNews(
              Array.isArray(data.news)
                ? data.news.filter(Boolean)
                : []
            );

            if (
              teamsChanged ||
              data.purseUpdatedToOneMillion !== true
            ) {
              await updateDoc(auctionDocRef, {
                teams: finalTeams,
                purseUpdatedToOneMillion: true
              });

              console.log(
                'APL teams, Gladiators squad and purses synchronized.'
              );
            }
          } else {
            if (auth.currentUser) {
              const initialTeams = normalizeTeams(INITIAL_TEAMS);

              await setDoc(auctionDocRef, {
                teams: initialTeams,
                unsoldPlayers: [],
                news: [],
                purseUpdatedToOneMillion: true
              });

              setTeams(initialTeams);
              setUnsoldPlayers([]);
              setNews([]);

              console.log('APL auction database initialized.');
            }
          }
        } catch (err) {
          console.error(
            'Firestore synchronization error:',
            err
          );
        }
      },
      (err) => {
        console.error('Firestore listener error:', err);
      }
    );

    return () => unsubscribe();
  }, [user, auctionDocRef]);

  // --------------------------------------------------
  // 6. NAVIGATION HELPERS
  // --------------------------------------------------

  const setCurrentView = (view) => {
    if (view === 'home') {
      navigate('/');
    } else {
      navigate(`/${view}`);
    }
  };

  const handleNavClick = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const handleSwitchTeam = (teamId) => {
    setActiveTeamId(teamId);
    setError('');
  };

  // --------------------------------------------------
  // 7. ACTIVE TEAM AND PLAYER LOOKUP
  // --------------------------------------------------

  const safeTeams = normalizeTeams(teams);
  const currentPath = location.pathname;

  const activeTeam =
    safeTeams.find((team) => team.id === activeTeamId) ||
    safeTeams[0] ||
    null;

  const parsedId = parseInt(playerId, 10);

  let playerToSell = null;

  if (!Number.isNaN(parsedId)) {
    playerToSell =
      MASTER_PLAYERS.find(
        (player) => Number(player.id) === parsedId
      ) ||
      FOREIGN_PLAYERS.find(
        (player) => Number(player.id) === parsedId
      ) ||
      null;
  }

  // --------------------------------------------------
  // 8. NEWS HANDLERS
  // --------------------------------------------------

  const handleAddNews = async (newNewsItem) => {
    try {
      const updatedNews = [
        newNewsItem,
        ...(Array.isArray(news) ? news : [])
      ];

      await updateDoc(auctionDocRef, {
        news: updatedNews
      });
    } catch (err) {
      console.error('Error adding news:', err);
      setError('Unable to post announcement. Please try again.');
    }
  };

  const handleRemoveNews = async (newsId) => {
    try {
      const updatedNews = (Array.isArray(news) ? news : []).filter(
        (item) => item.id !== newsId
      );

      await updateDoc(auctionDocRef, {
        news: updatedNews
      });
    } catch (err) {
      console.error('Error removing news:', err);
      setError('Unable to delete announcement. Please try again.');
    }
  };

  // --------------------------------------------------
  // 9. MARK PLAYER AS UNSOLD
  // --------------------------------------------------

  const handleMarkUnsold = async () => {
    setError('');

    if (!playerId) {
      return setError('Please enter a Player ID.');
    }

    if (!playerToSell) {
      return setError('Player ID not found.');
    }

    const isAlreadySold = safeTeams.some((team) =>
      team.players.some(
        (player) => Number(player.id) === parsedId
      )
    );

    if (isAlreadySold) {
      return setError(`${playerToSell.name} has already been sold!`);
    }

    const safeUnsoldPlayers = normalizePlayerList(unsoldPlayers);

    const isAlreadyUnsold = safeUnsoldPlayers.some(
      (player) => Number(player.id) === parsedId
    );

    if (isAlreadyUnsold) {
      return setError(
        `${playerToSell.name} is already in the Unsold Pool!`
      );
    }

    try {
      const updatedUnsold = [
        ...safeUnsoldPlayers,
        normalizePlayer(playerToSell)
      ];

      await updateDoc(auctionDocRef, {
        unsoldPlayers: updatedUnsold
      });

      setPlayerId('');
      setPrice('');
    } catch (err) {
      console.error('Error marking player unsold:', err);
      setError('Unable to update the Unsold Pool.');
    }
  };

  // --------------------------------------------------
  // 10. SELL PLAYER
  // --------------------------------------------------

  const handleSellPlayer = async (e) => {
    e.preventDefault();
    setError('');

    const sellPrice = parseInt(price, 10);

    const MAX_PLAYERS = 8;
    const BASE_PRICE = 25000;

    if (!playerId) {
      return setError('Please enter a Player ID.');
    }

    if (!playerToSell) {
      return setError('Player ID not found.');
    }

    if (!activeTeam) {
      return setError('Please select a team first.');
    }

    const activePlayers = Array.isArray(activeTeam.players)
      ? activeTeam.players
      : [];

    const activeBudget = Number(activeTeam.budget) || 0;

    const isAlreadySold = safeTeams.some((team) =>
      team.players.some(
        (player) => Number(player.id) === parsedId
      )
    );

    if (isAlreadySold) {
      return setError(`${playerToSell.name} has already been sold!`);
    }

    if (!Number.isFinite(sellPrice) || sellPrice <= 0) {
      return setError('Please enter a valid amount.');
    }

    if (sellPrice < BASE_PRICE) {
      return setError(
        `Minimum base price is Rs. ${BASE_PRICE.toLocaleString()}.`
      );
    }

    if (activePlayers.length >= MAX_PLAYERS) {
      return setError('Squad is already full.');
    }

    // FOREIGN PLAYER QUOTA
    if (activeTeam.id !== 'gladiators') {
      const foreignCount = activePlayers.filter(
        (player) => player.isForeign
      ).length;

      const emptySlots = MAX_PLAYERS - activePlayers.length;
      const foreignNeeded = 2 - foreignCount;

      if (playerToSell.isForeign) {
        if (foreignCount >= 2) {
          return setError(
            `${activeTeam.name} already have their maximum quota of 2 foreign players.`
          );
        }
      } else {
        if (emptySlots <= foreignNeeded) {
          return setError(
            `Bid failed! ${activeTeam.name} must reserve their remaining ${emptySlots} slot(s) exclusively for foreign players.`
          );
        }
      }
    }

    // CHECK TEAM BUDGET & MINIMUM RESERVE RULE
    const remainingSlotsAfterCurrent = Math.max(
      0,
      MAX_PLAYERS - activePlayers.length - 1
    );
    const reservedAmount = remainingSlotsAfterCurrent * BASE_PRICE;
    const maxAllowableBid = activeBudget - reservedAmount;

    if (activeBudget < sellPrice) {
      return setError(
        `Bid failed! Insufficient funds. ${activeTeam.name} only has Rs. ${activeBudget.toLocaleString()} remaining in their purse.`
      );
    }

    if (sellPrice > maxAllowableBid) {
      return setError(
        `Bid failed! ${activeTeam.name} must reserve Rs. ${reservedAmount.toLocaleString()} (Rs. ${BASE_PRICE.toLocaleString()} × ${remainingSlotsAfterCurrent} remaining slot${
          remainingSlotsAfterCurrent === 1 ? '' : 's'
        }). Maximum allowed bid: Rs. ${Math.max(0, maxAllowableBid).toLocaleString()}.`
      );
    }

    // CREATE PLAYER RECORD
    const newPlayer = {
      id: parsedId,
      name: playerToSell.name || 'Unknown',
      role: playerToSell.role || 'Unknown',
      price: sellPrice,
      isForeign: playerToSell.isForeign || false
    };

    const updatedTeams = safeTeams.map((team) => {
      if (team.id === activeTeamId) {
        return {
          ...team,
          budget: (Number(team.budget) || 0) - sellPrice,
          players: [
            ...team.players,
            newPlayer
          ]
        };
      }

      return team;
    });

    const updatedUnsold = normalizePlayerList(unsoldPlayers).filter(
      (player) => Number(player.id) !== parsedId
    );

    try {
      await updateDoc(auctionDocRef, {
        teams: updatedTeams,
        unsoldPlayers: updatedUnsold
      });

      setPlayerId('');
      setPrice('');
    } catch (err) {
      console.error('Error selling player:', err);
      setError('Unable to complete the sale. Please try again.');
    }
  };

  // --------------------------------------------------
  // 11. INCREASE TEAM BUDGET
  // --------------------------------------------------

  const handleIncreaseBudget = async (e) => {
    e.preventDefault();
    setError('');

    const amount = parseInt(boostAmount, 10);

    if (!Number.isFinite(amount) || amount <= 0) {
      return setError('Please enter a valid budget amount.');
    }

    const updatedTeams = safeTeams.map((team) => {
      if (team.id === activeTeamId) {
        return {
          ...team,
          budget: (Number(team.budget) || 0) + amount
        };
      }

      return team;
    });

    try {
      await updateDoc(auctionDocRef, {
        teams: updatedTeams
      });

      setBoostAmount('');
    } catch (err) {
      console.error('Error increasing budget:', err);
      setError('Unable to update the team budget.');
    }
  };

  // --------------------------------------------------
  // 12. REMOVE PLAYER FROM TEAM
  // --------------------------------------------------

  const handleRemovePlayer = async (
    teamId,
    playerIdToRemove
  ) => {
    const updatedTeams = safeTeams.map((team) => {
      if (team.id !== teamId) {
        return team;
      }

      const teamPlayers = Array.isArray(team.players)
        ? team.players
        : [];

      const playerToRemove = teamPlayers.find(
        (player) =>
          String(player.id) === String(playerIdToRemove)
      );

      if (
        !playerToRemove ||
        playerToRemove.isCaptain ||
        playerToRemove.isDirectSign
      ) {
        return team;
      }

      return {
        ...team,
        budget:
          (Number(team.budget) || 0) +
          (Number(playerToRemove.price) || 0),
        players: teamPlayers.filter(
          (player) =>
            String(player.id) !== String(playerIdToRemove)
        )
      };
    });

    try {
      await updateDoc(auctionDocRef, {
        teams: updatedTeams
      });
    } catch (err) {
      console.error('Error removing player:', err);
      setError('Unable to remove player from the team.');
    }
  };

  // --------------------------------------------------
  // 13. DOWNLOAD TEAM ROSTER PDF
  // --------------------------------------------------

  const handleDownloadPDF = () => {
    if (!activeTeam) {
      setError('Please select a team before downloading the roster.');
      return;
    }

    const pdf = new jsPDF();

    const pageWidth = pdf.internal.pageSize.width;
    const pageHeight = pdf.internal.pageSize.height;

    const teamPlayers = Array.isArray(activeTeam.players)
      ? activeTeam.players
      : [];

    // HEADER
    pdf.setFillColor(10, 17, 40);
    pdf.rect(0, 0, pageWidth, 40, 'F');

    pdf.setTextColor('#fbbf24');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(24);

    pdf.text(
      'APL AUCTION 2026',
      pageWidth / 2,
      18,
      { align: 'center' }
    );

    pdf.setTextColor('#ffffff');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(12);

    pdf.text(
      'OFFICIAL FRANCHISE ROSTER',
      pageWidth / 2,
      28,
      { align: 'center' }
    );

    // TEAM NAME
    pdf.setTextColor(activeTeam.color || '#000000');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(22);

    pdf.text(
      activeTeam.name.toUpperCase(),
      14,
      55
    );

    // PURSE STATUS
    pdf.setTextColor('#475569');
    pdf.setFontSize(12);

    const purseText =
      activeTeam.id === 'gladiators'
        ? 'STATUS: MASTER - TEAM CAPTAIN'
        : `REMAINING PURSE: RS. ${(
            Number(activeTeam.budget) || 0
          ).toLocaleString()}`;

    pdf.text(purseText, 14, 63);

    // TABLE
    const tableColumn = [
      'PLAYER ID',
      'PLAYER NAME',
      'SPECIALTY ROLE',
      'PURCHASE PRICE'
    ];

    const tableRows = [];

    teamPlayers.forEach((rawPlayer) => {
      const player = normalizePlayer(rawPlayer);

      if (!player) return;

      const id =
        player.isCaptain || player.isDirectSign
          ? 'DIR'
          : `#${player.id}`;

      let name = player.name;

      if (player.isCaptain) {
        name += ' (C)';
      } else if (player.isDirectSign) {
        name += ' (D)';
      }

      if (player.isForeign) {
        name += ' (Foreign)';
      }

      const role = player.role;

      const playerPrice =
        player.isCaptain || player.isDirectSign
          ? 'Direct Sign'
          : `Rs. ${player.price.toLocaleString()}`;

      tableRows.push([
        id,
        name,
        role,
        playerPrice
      ]);
    });

    autoTable(pdf, {
      head: [tableColumn],
      body: tableRows,
      startY: 70,
      theme: 'grid',

      headStyles: {
        fillColor: activeTeam.color || '#334155',
        textColor: '#ffffff',
        fontStyle: 'bold',
        fontSize: 10,
        halign: 'center'
      },

      bodyStyles: {
        fontSize: 10,
        textColor: '#1e293b',
        valign: 'middle'
      },

      alternateRowStyles: {
        fillColor: '#f8fafc'
      },

      columnStyles: {
        0: {
          halign: 'center',
          fontStyle: 'bold',
          textColor: '#64748b'
        },
        1: {
          fontStyle: 'bold',
          textColor: '#0f172a'
        },
        2: {
          halign: 'center'
        },
        3: {
          halign: 'right',
          fontStyle: 'bold',
          textColor: '#10b981'
        }
      },

      margin: {
        top: 70,
        left: 14,
        right: 14
      }
    });

    // FOOTER
    pdf.setTextColor('#94a3b8');
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'italic');

    const today = new Date().toLocaleString();

    pdf.text(
      `Generated securely by APL Auction System | ${today}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );

    const safeFileName = activeTeam.name.replace(
      /[^a-z0-9]/gi,
      '_'
    );

    pdf.save(`APL_2026_${safeFileName}_Roster.pdf`);
  };

  // --------------------------------------------------
  // 14. LOGOUT
  // --------------------------------------------------

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
      setIsMobileMenuOpen(false);
    } catch (err) {
      console.error('Logout error:', err);
      setError('Unable to log out. Please try again.');
    }
  };

  // --------------------------------------------------
  // 15. APPLICATION UI
  // --------------------------------------------------

  return (
    <div className="app-wrapper">

      {/* NAVIGATION */}
      <nav className="top-nav">

        <div className="nav-brand">
          <img
            src="/logos/APL logo.png"
            alt="APL Logo"
            className="nav-logo"
          />

          <div>
            APL <span>Auction</span>
          </div>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          className="mobile-menu-toggle"
          onClick={() =>
            setIsMobileMenuOpen(!isMobileMenuOpen)
          }
        >
          {isMobileMenuOpen ? '✕' : '☰'}
        </button>

        {/* NAVIGATION LINKS */}
        <div
          className={`nav-links ${
            isMobileMenuOpen ? 'mobile-active' : ''
          }`}
        >

          <button
            className={`nav-btn ${
              currentPath === '/' ? 'active-nav' : ''
            }`}
            onClick={() => handleNavClick('/')}
          >
            Home
          </button>

          {user && (
            <>
              <button
                className={`nav-btn ${
                  currentPath === '/live' ? 'active-nav' : ''
                }`}
                onClick={() => handleNavClick('/live')}
              >
                Live Presentation
              </button>

              <button
                className={`nav-btn ${
                  currentPath === '/dashboard' ? 'active-nav' : ''
                }`}
                onClick={() => handleNavClick('/dashboard')}
              >
                Management Dashboard
              </button>

              <button
                className={`nav-btn ${
                  currentPath === '/unsold' ? 'active-nav' : ''
                }`}
                onClick={() => handleNavClick('/unsold')}
              >
                Unsold Pool
              </button>
            </>
          )}

          <button
            className={`nav-btn ${
              currentPath === '/players' ? 'active-nav' : ''
            }`}
            onClick={() => handleNavClick('/players')}
          >
            View Players
          </button>

          <button
            className={`nav-btn ${
              currentPath === '/summary' ||
              currentPath === '/roster'
                ? 'active-nav'
                : ''
            }`}
            onClick={() => handleNavClick('/summary')}
          >
            All Teams Summary
          </button>

          {user ? (
            <button
              className="nav-btn"
              style={{
                backgroundColor: '#dc2626',
                marginLeft: '1rem'
              }}
              onClick={handleLogout}
            >
              Logout
            </button>
          ) : (
            <button
              className="nav-btn"
              style={{
                backgroundColor: '#2563eb',
                marginLeft: '1rem'
              }}
              onClick={() => handleNavClick('/login')}
            >
              Admin Login
            </button>
          )}

        </div>
      </nav>

      {/* PAGE CONTENT */}
      <div className="page-content">

        <Routes>

          {/* HOME */}
          <Route
            path="/"
            element={
              <Home
                setCurrentView={setCurrentView}
                user={user}
                news={news}
                onAddNews={handleAddNews}
                onRemoveNews={handleRemoveNews}
                teams={safeTeams}
                setActiveTeamId={setActiveTeamId}
              />
            }
          />

          {/* LOGIN */}
          <Route
            path="/login"
            element={<Login />}
          />

          {/* ALL PLAYERS */}
          <Route
            path="/players"
            element={
              <ViewPlayers
                teams={safeTeams}
                unsoldPlayers={unsoldPlayers}
              />
            }
          />

          {/* TEAM SUMMARY */}
          <Route
            path="/summary"
            element={
              <Summary
                teams={safeTeams}
                setActiveTeamId={setActiveTeamId}
                setCurrentView={setCurrentView}
              />
            }
          />

          {/* TEAM ROSTER */}
          <Route
            path="/roster"
            element={
              <Roster
                activeTeam={activeTeam}
                setCurrentView={setCurrentView}
                handleDownloadPDF={handleDownloadPDF}
              />
            }
          />

          {/* LIVE AUCTION */}
          <Route
            path="/live"
            element={
              <ProtectedRoute user={user}>
                <LiveAuction
                  teams={safeTeams}
                  unsoldPlayers={unsoldPlayers}
                  setUnsoldPlayers={setUnsoldPlayers}
                  setPlayerId={setPlayerId}
                  setCurrentView={setCurrentView}
                />
              </ProtectedRoute>
            }
          />

          {/* MANAGEMENT DASHBOARD */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user}>
                <Dashboard
                  teams={safeTeams}
                  activeTeamId={activeTeamId}
                  activeTeam={activeTeam}
                  handleSwitchTeam={handleSwitchTeam}
                  playerId={playerId}
                  setPlayerId={setPlayerId}
                  price={price}
                  setPrice={setPrice}
                  error={error}
                  setError={setError}
                  boostAmount={boostAmount}
                  setBoostAmount={setBoostAmount}
                  playerToSell={playerToSell}
                  handleSellPlayer={handleSellPlayer}
                  handleMarkUnsold={handleMarkUnsold}
                  handleIncreaseBudget={handleIncreaseBudget}
                  handleRemovePlayer={handleRemovePlayer}
                  handleDownloadPDF={handleDownloadPDF}
                />
              </ProtectedRoute>
            }
          />

          {/* UNSOLD PLAYERS */}
          <Route
            path="/unsold"
            element={
              <ProtectedRoute user={user}>
                <UnsoldPlayers
                  unsoldPlayers={unsoldPlayers}
                />
              </ProtectedRoute>
            }
          />

        </Routes>
      </div>
    </div>
  );
};

// --------------------------------------------------
// 16. ROOT APPLICATION
// --------------------------------------------------

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}