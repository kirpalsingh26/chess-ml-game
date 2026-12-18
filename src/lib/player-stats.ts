export interface GameRecord {
  id: string;
  opponent: string;
  opponentTitle?: string;
  opponentAvatar?: string;
  result: "win" | "loss" | "draw";
  playerColor: "w" | "b";
  ratingChange: number;
  userRatingAfter: number;
  movesCount: number;
  openingName: string;
  accuracy: number;
  date: string;
  duration: string;
  reason: "Checkmate" | "Resignation" | "Time Out" | "Agreement" | "Stalemate";
}

export interface PlayerProfile {
  name: string;
  title: string;
  rating: number;
  peakRating: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  currentStreak: number;
  averageAccuracy: number;
  recentGames: GameRecord[];
  ratingHistory: { date: string; rating: number }[];
  openingsStats: { name: string; played: number; winRate: number; color: "w" | "b" }[];
}

export const INITIAL_PLAYER_PROFILE: PlayerProfile = {
  name: "Kirpal Singh",
  title: "Candidate Master",
  rating: 1845,
  peakRating: 1912,
  gamesPlayed: 142,
  wins: 89,
  losses: 38,
  draws: 15,
  winRate: 63,
  currentStreak: 4,
  averageAccuracy: 88.4,
  ratingHistory: [
    { date: "Oct 1", rating: 1720 },
    { date: "Oct 8", rating: 1745 },
    { date: "Oct 15", rating: 1768 },
    { date: "Oct 22", rating: 1790 },
    { date: "Oct 29", rating: 1782 },
    { date: "Nov 5", rating: 1815 },
    { date: "Nov 12", rating: 1830 },
    { date: "Nov 17", rating: 1845 },
  ],
  openingsStats: [
    { name: "Ruy Lopez", played: 42, winRate: 71, color: "w" },
    { name: "Sicilian Defense (Najdorf)", played: 38, winRate: 66, color: "b" },
    { name: "Queen's Gambit Declined", played: 29, winRate: 62, color: "w" },
    { name: "King's Indian Defense", played: 18, winRate: 58, color: "b" },
    { name: "Caro-Kann Defense", played: 15, winRate: 67, color: "b" },
  ],
  recentGames: [
    {
      id: "gm-101",
      opponent: "Arthur Pendelton",
      opponentTitle: "IM",
      opponentAvatar: "AP",
      result: "win",
      playerColor: "w",
      ratingChange: +14,
      userRatingAfter: 1845,
      movesCount: 41,
      openingName: "Queen's Gambit Declined",
      accuracy: 94.2,
      date: "Today, 12:40",
      duration: "14m 20s",
      reason: "Checkmate",
    },
    {
      id: "gm-102",
      opponent: "Deep Sovereign",
      opponentTitle: "GM AI",
      opponentAvatar: "DS",
      result: "loss",
      playerColor: "b",
      ratingChange: -8,
      userRatingAfter: 1831,
      movesCount: 56,
      openingName: "Sicilian Najdorf",
      accuracy: 86.8,
      date: "Yesterday",
      duration: "21m 05s",
      reason: "Resignation",
    },
    {
      id: "gm-103",
      opponent: "Genevieve",
      opponentTitle: "CM",
      opponentAvatar: "GM",
      result: "win",
      playerColor: "w",
      ratingChange: +11,
      userRatingAfter: 1839,
      movesCount: 34,
      openingName: "Ruy Lopez (Closed)",
      accuracy: 91.5,
      date: "2 days ago",
      duration: "11m 45s",
      reason: "Checkmate",
    },
    {
      id: "gm-104",
      opponent: "Elena Rostov",
      opponentTitle: "WGM",
      opponentAvatar: "ER",
      result: "draw",
      playerColor: "b",
      ratingChange: +2,
      userRatingAfter: 1828,
      movesCount: 48,
      openingName: "Caro-Kann Advance",
      accuracy: 89.0,
      date: "3 days ago",
      duration: "18m 10s",
      reason: "Agreement",
    },
    {
      id: "gm-105",
      opponent: "Alistair",
      opponentTitle: "Club",
      opponentAvatar: "AL",
      result: "win",
      playerColor: "w",
      ratingChange: +6,
      userRatingAfter: 1826,
      movesCount: 26,
      openingName: "Italian Game (Giuoco Piano)",
      accuracy: 96.1,
      date: "5 days ago",
      duration: "8m 15s",
      reason: "Resignation",
    },
  ],
};
