// TMDB에서 영화 포스터 경로를 찾아 src/data/posters.json에 저장한다.
// 사용: TMDB_API_KEY=<v3 키> node scripts/fetch-posters.mjs   (또는 TMDB_READ_TOKEN=<v4 읽기 토큰>)
// 이미 찾은 영화는 건너뛴다. --force 로 모두 다시 찾는다.
import { readFile, writeFile } from "node:fs/promises";

const directorsPath = new URL("../src/data/directors.ts", import.meta.url);
const postersPath = new URL("../src/data/posters.json", import.meta.url);
const apiKey = process.env.TMDB_API_KEY?.trim();
const readToken = process.env.TMDB_READ_TOKEN?.trim();
const force = process.argv.includes("--force");

if (!apiKey && !readToken) {
  console.error("TMDB_API_KEY 또는 TMDB_READ_TOKEN 환경변수가 필요합니다.");
  process.exit(1);
}

/** directors.ts의 defineDirector(...) 목록에서 감독 원어 이름과 영화(id, 원제, 연도)를 읽는다. */
function parseDirectors(source) {
  const directors = [];
  const blocks = source.split(/defineDirector\(/).slice(1);
  for (const block of blocks) {
    const head = block.match(/^\s*\d+,\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]*)"/);
    if (!head) continue;
    const movies = [];
    for (const m of block.matchAll(/\{\s*id:\s*"([^"]+)",\s*titleKo:\s*"([^"]*)"(?:,\s*titleOriginal:\s*"([^"]*)")?,\s*year:\s*(\d{4})/g)) {
      movies.push({ id: m[1], titleKo: m[2], titleOriginal: m[3] || m[2], year: Number(m[4]) });
    }
    directors.push({ id: head[1], nameKo: head[2], nameOriginal: head[3], movies });
  }
  return directors;
}

async function tmdb(path, params) {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  if (apiKey) url.searchParams.set("api_key", apiKey);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const res = await fetch(url, { headers: readToken ? { Authorization: `Bearer ${readToken}` } : {} });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`TMDB ${res.status} ${path}`);
    return res.json();
  }
  throw new Error(`TMDB rate limit ${path}`);
}

const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");

/** 원제·연도로 찾고, 연도가 ±1 안에 있고 제목이 맞는 결과를 고른다. */
async function findPoster(movie) {
  for (const query of [movie.titleOriginal, movie.titleKo]) {
    const data = await tmdb("/search/movie", { query, year: movie.year, include_adult: false, language: "ko-KR" });
    let results = data.results ?? [];
    if (results.length === 0) {
      results = (await tmdb("/search/movie", { query, include_adult: false, language: "ko-KR" })).results ?? [];
    }
    const near = results.filter((r) => {
      const y = Number((r.release_date ?? "").slice(0, 4));
      return y && Math.abs(y - movie.year) <= 1 && r.poster_path;
    });
    const exact = near.find((r) => [r.original_title, r.title].some((t) => t && norm(t) === norm(query)));
    const pick = exact ?? near[0];
    if (pick) return pick.poster_path;
  }
  return null;
}

const directors = parseDirectors(await readFile(directorsPath, "utf8"));
const posters = JSON.parse(await readFile(postersPath, "utf8"));
const missing = [];
let found = 0;
for (const director of directors) {
  for (const movie of director.movies) {
    if (!force && posters[movie.id]) continue;
    try {
      const path = await findPoster(movie);
      if (path) {
        posters[movie.id] = path;
        found += 1;
      } else missing.push(`${director.nameKo} · ${movie.titleKo} (${movie.year})`);
    } catch (error) {
      missing.push(`${director.nameKo} · ${movie.titleKo}: ${error.message}`);
    }
  }
}
const sorted = Object.fromEntries(Object.entries(posters).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(postersPath, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`found ${found}, total ${Object.keys(sorted).length}, missing ${missing.length}`);
for (const line of missing) console.log(`  - ${line}`);
