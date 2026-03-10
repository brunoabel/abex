export interface Game {
  id: string;
  title: string;
  genre: string;
  rating: number;
  platform: string;
  developer: string;
  releaseYear: number;
  description: string;
  image: string;
}

export type GameStatus = 'none' | 'played' | 'platinumed';

export interface UserGameData {
  status: GameStatus;
  isWishlisted: boolean;
  updatedAt: string;
}

export interface UserData {
  wishlist: string[];
  played: string[];
  platinumed: string[];
}
