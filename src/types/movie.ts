export type RatingValue = 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5;

export type Movie = {
  id: string;
  directorId: string;
  titleKo: string;
  titleOriginal?: string;
  year: number;
};

export type Director = {
  id: string;
  nameKo: string;
  nameOriginal?: string;
  sortOrder: number;
  movies: Movie[];
};

export type MovieState = {
  movieId: string;
  watched: boolean;
  rating: RatingValue | null;
  updatedAt: string | null;
};

export type MovieFilter = "all" | "watched" | "unwatched" | "rated";

export type SyncSnapshot = {
  lastSyncedAt: string | null;
  pendingCount: number;
};
