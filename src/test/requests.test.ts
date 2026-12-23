import { describe, expect, it } from "vitest";
import { applyRequest, validateRequest, type RequestDraft } from "@/lib/requests";
import { posterUrl } from "@/lib/posters";
import type { CatalogRequest, Director } from "@/types/movie";

const catalog: Director[] = [
  {
    id: "bong-joon-ho",
    nameKo: "봉준호",
    nameOriginal: "Bong Joon-ho",
    sortOrder: 1,
    movies: [{ id: "parasite", directorId: "bong-joon-ho", titleKo: "기생충", titleOriginal: "Parasite", year: 2019 }],
  },
];

const draft = (patch: Partial<RequestDraft> = {}): RequestDraft => ({
  directorId: "bong-joon-ho",
  directorNameKo: "",
  directorNameOriginal: "",
  titleKo: "미키 17",
  titleOriginal: "Mickey 17",
  year: 2025,
  note: "",
  ...patch,
});

const request = (patch: Partial<CatalogRequest> = {}): CatalogRequest => ({
  id: "r1",
  directorId: "bong-joon-ho",
  directorNameKo: "봉준호",
  directorNameOriginal: "Bong Joon-ho",
  titleKo: "미키 17",
  titleOriginal: "Mickey 17",
  year: 2025,
  note: "",
  requesterUid: "u1",
  requesterEmail: null,
  status: "pending",
  createdAt: null,
  ...patch,
});

describe("validateRequest", () => {
  it("fills the director name from the catalog", () => {
    expect(validateRequest(draft(), catalog).value).toMatchObject({ directorNameKo: "봉준호", directorNameOriginal: "Bong Joon-ho" });
  });

  it("rejects duplicates, missing titles, bad years and unnamed new directors", () => {
    expect(validateRequest(draft({ titleKo: "기 생 충", year: 2019 }), catalog).error).toBe("이미 목록에 있는 영화예요.");
    expect(validateRequest(draft({ titleKo: " " }), catalog).error).toBe("영화 제목을 적어 주세요.");
    expect(validateRequest(draft({ year: 1700 }), catalog).error).toBe("개봉 연도를 확인해 주세요.");
    expect(validateRequest(draft({ directorId: null }), catalog).error).toBe("새 감독의 이름을 적어 주세요.");
  });
});

describe("applyRequest", () => {
  it("adds a movie to an existing director in year order", () => {
    const { catalog: next, added } = applyRequest(catalog, request());
    expect(added).toBe(true);
    expect(next[0].movies.map((m) => m.titleKo)).toEqual(["기생충", "미키 17"]);
    expect(catalog[0].movies).toHaveLength(1);
  });

  it("creates a new director when needed and matches existing ones by name", () => {
    const newDirector = applyRequest(catalog, request({ directorId: null, directorNameKo: "박찬욱", directorNameOriginal: "Park Chan-wook", titleKo: "어쩔수가없다", year: 2025 }));
    expect(newDirector.catalog).toHaveLength(2);
    expect(newDirector.catalog[1].movies[0].directorId).toBe(newDirector.catalog[1].id);
    const byName = applyRequest(catalog, request({ directorId: null, directorNameKo: "봉 준호" }));
    expect(byName.catalog).toHaveLength(1);
  });

  it("leaves the catalog alone for a duplicate", () => {
    const result = applyRequest(catalog, request({ titleKo: "기생충", titleOriginal: "Parasite", year: 2019 }));
    expect(result).toEqual({ catalog, added: false });
  });
});

describe("posterUrl", () => {
  it("prefers a valid admin path and ignores unsafe values", () => {
    expect(posterUrl({ id: "x", posterPath: "/abc.jpg" })).toBe("https://image.tmdb.org/t/p/w92/abc.jpg");
    expect(posterUrl({ id: "x", posterPath: "https://evil.example/x.jpg" })).toBeNull();
    expect(posterUrl({ id: "x" })).toBeNull();
  });
});
