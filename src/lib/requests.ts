import type { CatalogRequest, Director, Movie } from "@/types/movie";

export type RequestDraft = Pick<
  CatalogRequest,
  "directorId" | "directorNameKo" | "directorNameOriginal" | "titleKo" | "titleOriginal" | "year" | "note"
>;

const MAX = { name: 60, title: 120, note: 300 };

/** 입력값을 다듬고 문제가 있으면 사용자에게 보여 줄 문장을 돌려준다. */
export function validateRequest(draft: RequestDraft, catalog: Director[], now = new Date()): { value?: RequestDraft; error?: string } {
  const value: RequestDraft = {
    directorId: draft.directorId || null,
    directorNameKo: draft.directorNameKo.trim().slice(0, MAX.name),
    directorNameOriginal: draft.directorNameOriginal.trim().slice(0, MAX.name),
    titleKo: draft.titleKo.trim().slice(0, MAX.title),
    titleOriginal: draft.titleOriginal.trim().slice(0, MAX.title),
    year: Math.trunc(Number(draft.year)),
    note: draft.note.trim().slice(0, MAX.note),
  };

  const director = value.directorId ? catalog.find((d) => d.id === value.directorId) : null;
  if (value.directorId && !director) return { error: "감독을 다시 골라 주세요." };
  if (director) {
    value.directorNameKo = director.nameKo;
    value.directorNameOriginal = director.nameOriginal ?? "";
  } else if (!value.directorNameKo) {
    return { error: "새 감독의 이름을 적어 주세요." };
  }
  if (!value.titleKo) return { error: "영화 제목을 적어 주세요." };
  if (!Number.isFinite(value.year) || value.year < 1888 || value.year > now.getFullYear() + 3) {
    return { error: "개봉 연도를 확인해 주세요." };
  }
  if (director && findDuplicate(director.movies, value)) {
    return { error: "이미 목록에 있는 영화예요." };
  }
  return { value };
}

const normalize = (s: string | undefined) => (s ?? "").toLowerCase().replace(/\s+/g, "");

function findDuplicate(movies: Movie[], draft: Pick<RequestDraft, "titleKo" | "titleOriginal" | "year">) {
  return movies.find(
    (m) =>
      Math.abs(m.year - draft.year) <= 1 &&
      (normalize(m.titleKo) === normalize(draft.titleKo) ||
        (!!draft.titleOriginal && normalize(m.titleOriginal) === normalize(draft.titleOriginal))),
  );
}

/** 승인한 요청을 카탈로그에 반영한 새 카탈로그를 돌려준다. 이미 같은 영화가 있으면 그대로 둔다. */
export function applyRequest(catalog: Director[], request: CatalogRequest): { catalog: Director[]; added: boolean } {
  const next = structuredClone(catalog);
  const movie: Movie = {
    id: `req-${request.id}`,
    directorId: "",
    titleKo: request.titleKo,
    titleOriginal: request.titleOriginal || undefined,
    year: request.year,
  };

  let director =
    (request.directorId && next.find((d) => d.id === request.directorId)) ||
    next.find(
      (d) =>
        normalize(d.nameKo) === normalize(request.directorNameKo) ||
        (!!request.directorNameOriginal && normalize(d.nameOriginal) === normalize(request.directorNameOriginal)),
    );

  if (!director) {
    director = {
      id: `req-director-${request.id}`,
      nameKo: request.directorNameKo,
      nameOriginal: request.directorNameOriginal || undefined,
      sortOrder: next.length + 1,
      movies: [],
    };
    next.push(director);
  }

  if (findDuplicate(director.movies, request)) return { catalog: catalog, added: false };
  movie.directorId = director.id;
  director.movies.push(movie);
  director.movies.sort((a, b) => a.year - b.year);
  return { catalog: next, added: true };
}
