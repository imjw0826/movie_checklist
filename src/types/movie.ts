export type RatingValue = 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5;

export type Movie = {
  id: string;
  directorId: string;
  titleKo: string;
  titleOriginal?: string;
  year: number;
  /** TMDB 포스터 경로 (예: "/abc123.jpg"). 비어 있으면 src/data/posters.json에서 찾는다. */
  posterPath?: string;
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

export type CatalogRequestStatus = "pending" | "approved" | "rejected";

/** 사용자가 보낸 감독·영화 추가 요청. 관리자가 승인하면 카탈로그에 들어간다. */
export type CatalogRequest = {
  id: string;
  /** 기존 감독에 영화를 더하면 그 감독 id, 새 감독이면 null */
  directorId: string | null;
  directorNameKo: string;
  directorNameOriginal: string;
  titleKo: string;
  titleOriginal: string;
  year: number;
  note: string;
  requesterUid: string;
  requesterEmail: string | null;
  status: CatalogRequestStatus;
  createdAt: string | null;
};
