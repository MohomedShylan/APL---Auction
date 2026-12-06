// src/playersData.js

const realPlayers = [
  { id: 1, name: 'Ashen Fernando ', role: 'Bowler' },
  { id: 3, name: 'Susantha Bandara', role: 'All-Rounder' },
  { id: 4, name: 'Kalum Kumara', role: 'All-Rounder' },
  { id: 5, name: 'Viraj Madushan', role: 'All-Rounder' },
  { id: 6, name: 'Pasindu Jayathilaka', role: 'Batsman' },
  { id: 8, name: 'Nimantha Gihan', role: 'Batsman' },
  { id: 9, name: 'Akindu Bosika', role: 'Batsman' },
  { id: 10, name: 'Chamin Thishakya', role: 'All-Rounder' },
  { id: 11, name: 'Pasindu Jayathilaka', role: 'All-Rounder' },
  { id: 13, name: 'Supun Buddika', role: 'Batsman' },
  { id: 14, name: 'Janitha Rumesh', role: 'All-Rounder' },
  { id: 16, name: 'Saman', role: 'All-Rounder' },
  { id: 17, name: 'Saranga Dimuth', role: 'All-Rounder' },
  { id: 18, name: 'Gayan Palapathwala', role: 'All-Rounder' },
  { id: 19, name: 'Nadeesh Shashmitha', role: 'Batsman' },
  { id: 20, name: 'Chathuranga Basnayaka', role: 'Batsman' },
  { id: 21, name: 'Isuru Praneeth', role: 'Bowler' },
  { id: 22, name: 'Sandun', role: 'Batsman' },
  { id: 24, name: 'Nadun Eranga', role: 'All-Rounder' },
  { id: 26, name: 'Eranda Imalka', role: 'All-Rounder' },
  { id: 29, name: 'Nadeeja Dilum', role: 'All-Rounder' },
  { id: 34, name: 'K.R.M Safran', role: 'All-Rounder' },
  { id: 36, name: 'F Imran', role: 'All-Rounder' },
  { id: 37, name: 'M Jesmil', role: 'All-Rounder' },
  { id: 38, name: 'Janith Dissanayake', role: 'All-Rounder' },
  { id: 39, name: 'Nalaka', role: 'All-Rounder' },
  { id: 40, name: 'Mohomad Shylan', role: 'All-Rounder' },
  { id: 42, name: 'Shahnas', role: 'All-Rounder' },
  { id: 44, name: 'Thamseen', role: 'All-Rounder' },
  { id: 45, name: 'Sahran', role: 'All-Rounder' },
  { id: 46, name: 'Farik', role: 'All-Rounder' },
  { id: 47, name: 'Dhanja Lushan', role: 'All-Rounder' },
  { id: 49, name: 'Jeewan', role: 'Batsman' },
  { id: 50, name: 'Hasiya', role: 'All-Rounder' },
  { id: 52, name: 'Dhanushka Chathuranga', role: 'All-Rounder' },
  { id: 54, name: 'Pasindu Sachintha', role: 'All-Rounder' },
  { id: 55, name: 'Supun Adipaththu', role: 'All-Rounder' },
  { id: 59, name: 'Damiyuth Shashmika', role: 'All-Rounder' },
  { id: 62, name: 'Ramesh', role: 'All-Rounder' },
  { id: 63, name: 'Dilantha Bandara', role: 'All-Rounder' },
  { id: 64, name: 'Madushanka Kumara', role: 'Batsman' },
  { id: 65, name: 'Sanjana Kariyawasam', role: 'All-Rounder' },
  { id: 67, name: 'Rukshan', role: 'All-Rounder' },
  { id: 68, name: 'Ananda Bakmeewewa', role: 'All-Rounder' },
  { id: 69, name: 'Shakthi Malshan', role: 'All-Rounder' },
  { id: 70, name: 'Jagath Chandrasiri', role: 'Batsman' },
  { id: 72, name: 'Rukshan', role: 'All-Rounder' },
  { id: 74, name: 'Sarath Jayakodi', role: 'All-Rounder' },
  { id: 76, name: 'Pradip Kumara', role: 'All-Rounder' },
  { id: 78, name: 'Sajith', role: 'All-Rounder' },
  { id: 79, name: 'Milina Kosala', role: 'All-Rounder' },
  { id: 80, name: 'Avishka Supun', role: 'Batsman' },
  { id: 81, name: 'Mahesh', role: 'All-Rounder' },
  { id: 82, name: 'Suresh', role: 'All-Rounder' },

];

const generatedPlayers = Array.from({ length: 60 }, (_, index) => {
  const currentId = index + 100; // Starts at ID 9
  return {
    id: currentId,
    name: `Player Name ${currentId}`,
    role: currentId % 2 === 0 ? 'Bowler' : 'Batsman'
  };
});

export const MASTER_PLAYERS = [...realPlayers, ...generatedPlayers];