import { useState, useEffect, useCallback } from "react";

// ── Real movie poster URLs (TMDB CDN) ────────────────────────────────────────
const MOVIE_DATA = [
  { id:1,  title:"The Dark Knight",           year:2008, rating:4.9, genres:"Action|Crime|Drama",     poster:"https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg", accent:"#f5a623" },
  { id:2,  title:"Inception",                 year:2010, rating:4.8, genres:"Sci-Fi|Action|Thriller",  poster:"https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/s3TBrRGB1iav7gFOCNx3H31MoES.jpg", accent:"#4fc3f7" },
  { id:3,  title:"Interstellar",              year:2014, rating:4.8, genres:"Sci-Fi|Drama|Adventure",  poster:"https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/xu9zaAevzQ5nnrsXN6JcahLnG4i.jpg", accent:"#ff8c00" },
  { id:4,  title:"The Matrix",                year:1999, rating:4.7, genres:"Sci-Fi|Action",           poster:"https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg", accent:"#00e676" },
  { id:5,  title:"Pulp Fiction",              year:1994, rating:4.8, genres:"Crime|Drama|Thriller",    poster:"https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/suaEOtk1N1sgg2MTM42GykDe63V.jpg", accent:"#e53935" },
  { id:6,  title:"Forrest Gump",              year:1994, rating:4.7, genres:"Drama|Romance|Comedy",    poster:"https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/3h1JZGDhZ8nzxdgvkxha0qBqi05.jpg", accent:"#43a047" },
  { id:7,  title:"The Godfather",             year:1972, rating:4.9, genres:"Crime|Drama",             poster:"https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsLeMLoiBfnyw.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/tmU7GeKVybMWFButWEGl2M4GeiP.jpg", accent:"#b71c1c" },
  { id:8,  title:"Fight Club",                year:1999, rating:4.7, genres:"Drama|Thriller",          poster:"https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/hZkgoQYus5vegHoetLkCJzb17zJ.jpg", accent:"#ff7043" },
  { id:9,  title:"Goodfellas",                year:1990, rating:4.8, genres:"Crime|Drama",             poster:"https://image.tmdb.org/t/p/w500/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/sw7mordbZxgITU877yTpZCud90M.jpg", accent:"#fdd835" },
  { id:10, title:"The Shawshank Redemption",  year:1994, rating:4.9, genres:"Drama|Crime",             poster:"https://image.tmdb.org/t/p/w500/lyQBXzOQSuE59IsHyhrp0qIiPAz.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg", accent:"#ef6c00" },
  { id:11, title:"Avengers: Endgame",         year:2019, rating:4.7, genres:"Action|Adventure|Sci-Fi", poster:"https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg", accent:"#7b1fa2" },
  { id:12, title:"Black Panther",             year:2018, rating:4.5, genres:"Action|Adventure|Sci-Fi", poster:"https://image.tmdb.org/t/p/w500/uxzzxijgPIY7slzFvMotPv8wjKA.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/b6ZJZHUdMEFECvGiDpJjlfUWela.jpg", accent:"#9c27b0" },
  { id:13, title:"Parasite",                  year:2019, rating:4.8, genres:"Drama|Thriller|Comedy",   poster:"https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg", accent:"#00897b" },
  { id:14, title:"Joker",                     year:2019, rating:4.6, genres:"Crime|Drama|Thriller",    poster:"https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/n6bUvigpRFqSwmPp1m25gM6jsnE.jpg", accent:"#f57f17" },
  { id:15, title:"Blade Runner 2049",         year:2017, rating:4.6, genres:"Sci-Fi|Drama|Mystery",    poster:"https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/ilRyazdMJwN3wfOXHblWNh3XRWY.jpg", accent:"#f9a825" },
  { id:16, title:"Get Out",                   year:2017, rating:4.6, genres:"Horror|Mystery|Thriller", poster:"https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/oeGmDaagr7n3YKWH6M0nJkijWl2.jpg", accent:"#c62828" },
  { id:17, title:"Oppenheimer",               year:2023, rating:4.8, genres:"Drama|History|Thriller",  poster:"https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg", accent:"#ff6f00" },
  { id:18, title:"Dune",                      year:2021, rating:4.7, genres:"Sci-Fi|Adventure|Drama",  poster:"https://image.tmdb.org/t/p/w500/d5NXSklpcKMnPbSIGEMPFl2VJMA.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg", accent:"#f57c00" },
  { id:19, title:"Top Gun: Maverick",         year:2022, rating:4.7, genres:"Action|Drama",            poster:"https://image.tmdb.org/t/p/w500/62HCnUTHk3kaolbRa3X09ypZYRj.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/AkB7wWxPyZ5aExlRKPqiuSoHGi9.jpg", accent:"#1565c0" },
  { id:20, title:"Everything Everywhere",     year:2022, rating:4.8, genres:"Sci-Fi|Comedy|Action",    poster:"https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/ohCNKBfxHRheHeFLEFOb9a4NeCP.jpg", accent:"#e91e63" },
  { id:21, title:"La La Land",                year:2016, rating:4.5, genres:"Drama|Romance|Music",     poster:"https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/nadTnfJgCAqoSanpiKzQqCqcIbl.jpg", accent:"#f06292" },
  { id:22, title:"Whiplash",                  year:2014, rating:4.8, genres:"Drama|Music",             poster:"https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/nTgBpTWTBqEZPOV2HpIbQOVrCJb.jpg", accent:"#d84315" },
  { id:23, title:"Knives Out",                year:2019, rating:4.6, genres:"Mystery|Comedy|Crime",    poster:"https://image.tmdb.org/t/p/w500/pThyQovXQrws2hmTypGSGIjJBOf.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/sQLmNmTcxgoF5HCGGN9GFfAJJ0m.jpg", accent:"#558b2f" },
  { id:24, title:"The Grand Budapest Hotel",  year:2014, rating:4.5, genres:"Comedy|Drama|Adventure",  poster:"https://image.tmdb.org/t/p/w500/eWdyYQreja6JrobkXB6M0AB09mN.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/l3dpM65pWEVgVZPpYIGEfK3BPJT.jpg", accent:"#ec407a" },
  { id:25, title:"Moonlight",                 year:2016, rating:4.6, genres:"Drama|Romance",           poster:"https://image.tmdb.org/t/p/w500/4911T5FbJ9eAlnL0TgbKnBEBhYK.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/pvGAXVdpBRGqYLSGSg5UmKIi0lZ.jpg", accent:"#0277bd" },
  { id:26, title:"Mad Max: Fury Road",        year:2015, rating:4.7, genres:"Action|Adventure|Sci-Fi", poster:"https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/8cah9cQpSTBXBiHDkFbDGXqANqM.jpg", accent:"#e65100" },
  { id:27, title:"1917",                      year:2019, rating:4.7, genres:"Drama|War|History",       poster:"https://image.tmdb.org/t/p/w500/iZf0KyrE25z1sage4SYFLCCrMi9.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/dOBHKFLmKGVIVDXPFVXn0JsepOZ.jpg", accent:"#78909c" },
  { id:28, title:"Her",                       year:2013, rating:4.5, genres:"Drama|Romance|Sci-Fi",    poster:"https://image.tmdb.org/t/p/w500/eCOtqtfvn7mxGrFMgCgQMenxXSo.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/k6cWQqhJlLpFdRqaOjxQEEaqJv3.jpg", accent:"#ff4081" },
  { id:29, title:"Arrival",                   year:2016, rating:4.6, genres:"Sci-Fi|Drama|Mystery",    poster:"https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/kj2e42MTzkaCmPqT9bxFXVXFiLF.jpg", accent:"#80cbc4" },
  { id:30, title:"Barbie",                    year:2023, rating:4.4, genres:"Comedy|Fantasy|Adventure",poster:"https://image.tmdb.org/t/p/w500/iuFNMS8vlbhoo5Hpqfd8s0PUMGe.jpg", backdrop:"https://image.tmdb.org/t/p/w1280/ctMserH0g1o8jFPLOSFTAGCHEWH.jpg", accent:"#f06292" },
];

const GENRES = ["Action","Adventure","Animation","Comedy","Crime","Drama","Fantasy","Horror","Mystery","Romance","Sci-Fi","Thriller","War","Music","History"];

// ── ML ────────────────────────────────────────────────────────────────────────
function getVec(m) {
  return [...GENRES.map(g => m.genres.includes(g) ? 1 : 0), (m.year - 1970) / 55];
}
function cosSim(a, b) {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0);
  const na = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
  const nb = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
  return na && nb ? dot / (na * nb) : 0;
}
function getSimilar(id, n = 8) {
  const src = MOVIE_DATA.find(m => m.id === id);
  if (!src) return [];
  const v = getVec(src);
  return MOVIE_DATA.filter(m => m.id !== id)
    .map(m => ({ ...m, similarity: cosSim(v, getVec(m)) }))
    .sort((a, b) => b.similarity - a.similarity).slice(0, n);
}
function getTrending(n = 14) {
  return [...MOVIE_DATA].sort((a, b) => b.rating - a.rating).slice(0, n);
}
function getRecs(ratings, n = 12) {
  if (!Object.keys(ratings || {}).length) return getTrending(n);
  const liked = Object.entries(ratings).filter(([, v]) => v >= 4).map(([id]) => +id);
  if (!liked.length) return getTrending(n);
  return MOVIE_DATA.filter(m => !ratings[m.id])
    .map(m => {
      const score = liked.reduce((s, id) => {
        const src = MOVIE_DATA.find(x => x.id === id);
        return src ? s + cosSim(getVec(src), getVec(m)) : s;
      }, 0) / liked.length;
      return { ...m, score };
    })
    .sort((a, b) => b.score - a.score).slice(0, n);
}

// ── Tokens ────────────────────────────────────────────────────────────────────
const C = {
  bg: "#07090f",
  s1: "#0d1120",
  s2: "#121929",
  s3: "#182135",
  border: "#1d2d47",
  text: "#dde6f5",
  muted: "#4a6080",
  dim: "#2a3a52",
  gold: "#e8b84b",
  goldGlow: "rgba(232,184,75,0.15)",
  red: "#f44551",
  font: "'Sora', sans-serif",
  mono: "'JetBrains Mono', monospace",
};

// ── Stars ─────────────────────────────────────────────────────────────────────
function Stars({ value, onChange, size = 15 }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[1,2,3,4,5].map(s => (
        <span key={s}
          onMouseEnter={() => onChange && setHover(s)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange?.(s)}
          style={{
            fontSize: size, cursor: onChange ? "pointer" : "default",
            color: s <= (hover || value) ? C.gold : C.dim,
            transition: "color 0.1s, transform 0.1s",
            transform: hover === s && onChange ? "scale(1.4)" : "scale(1)",
            display: "inline-block", userSelect: "none", lineHeight: 1,
          }}>★</span>
      ))}
    </div>
  );
}

// ── Chip ──────────────────────────────────────────────────────────────────────
function Chip({ label, color }) {
  return (
    <span style={{
      background: color + "1a", color, border: `1px solid ${color}40`,
      padding: "3px 10px", borderRadius: 20, fontSize: 10,
      fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase",
      fontFamily: C.mono, whiteSpace: "nowrap",
    }}>{label}</span>
  );
}

// ── Poster Card ───────────────────────────────────────────────────────────────
function Card({ movie, onClick, onRate, userRating, width = 170 }) {
  const [hov, setHov] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => onClick?.(movie)}
      style={{
        flexShrink: 0, width, borderRadius: 14, overflow: "hidden",
        cursor: "pointer", background: C.s2,
        transform: hov ? "translateY(-8px) scale(1.03)" : "none",
        transition: "transform 0.28s cubic-bezier(.34,1.56,.64,1), box-shadow 0.28s",
        boxShadow: hov
          ? `0 20px 50px ${movie.accent}44, 0 0 0 1.5px ${movie.accent}55`
          : `0 4px 18px rgba(0,0,0,0.5)`,
      }}>
      {/* Poster */}
      <div style={{ position: "relative", height: width * 1.5, background: C.s3, overflow: "hidden" }}>
        {!loaded && (
          <div style={{
            position: "absolute", inset: 0,
            background: `linear-gradient(135deg, ${movie.accent}18, ${C.s3})`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontSize: 36, opacity: 0.2 }}>🎬</span>
          </div>
        )}
        <img
          src={movie.poster} alt={movie.title}
          onLoad={() => setLoaded(true)}
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: loaded ? 1 : 0, transition: "opacity 0.4s" }}
        />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to top, rgba(7,9,15,0.95) 0%, rgba(7,9,15,0.1) 55%, transparent 100%)",
          opacity: hov ? 1 : 0.5, transition: "opacity 0.25s",
        }} />
        {movie.rating >= 4.8 && (
          <div style={{
            position: "absolute", top: 9, left: 9,
            background: C.red, borderRadius: 7, padding: "3px 8px",
            fontSize: 9, fontWeight: 900, color: "#fff", letterSpacing: "0.08em",
          }}>🔥 TOP</div>
        )}
        <div style={{
          position: "absolute", top: 9, right: 9,
          background: "rgba(0,0,0,0.72)", backdropFilter: "blur(10px)",
          borderRadius: 8, padding: "3px 8px",
          fontSize: 11, fontWeight: 800, color: C.gold,
          border: `1px solid ${C.gold}44`, fontFamily: C.mono,
        }}>★ {movie.rating}</div>
        {hov && (
          <div style={{
            position: "absolute", inset: 0, display: "flex",
            alignItems: "center", justifyContent: "center",
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: "rgba(255,255,255,0.12)", backdropFilter: "blur(12px)",
              border: "1.5px solid rgba(255,255,255,0.25)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, paddingLeft: 3, color: "#fff",
            }}>▶</div>
          </div>
        )}
      </div>
      {/* Info */}
      <div style={{ padding: "11px 13px 13px" }}>
        <div style={{
          color: C.text, fontSize: 12, fontWeight: 700, lineHeight: 1.35,
          marginBottom: 3, overflow: "hidden", display: "-webkit-box",
          WebkitLineClamp: 2, WebkitBoxOrient: "vertical", fontFamily: C.font,
        }}>{movie.title}</div>
        <div style={{ color: C.muted, fontSize: 10, marginBottom: 7, fontFamily: C.mono }}>{movie.year}</div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: onRate ? 7 : 0 }}>
          {movie.genres.split("|").slice(0, 2).map(g => <Chip key={g} label={g} color={movie.accent} />)}
        </div>
        {onRate && (
          <div onClick={e => e.stopPropagation()} style={{ marginTop: 2 }}>
            <Stars value={userRating || 0} onChange={r => onRate(movie.id, r)} size={12} />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Row ───────────────────────────────────────────────────────────────────────
function Row({ title, sub, movies, onSelect, onRate, userRatings }) {
  return (
    <div style={{ marginBottom: 46 }}>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "baseline", gap: 10 }}>
        <h2 style={{ color: C.text, fontSize: 19, fontWeight: 800, margin: 0, fontFamily: C.font, letterSpacing: "-0.025em" }}>{title}</h2>
        {sub && <span style={{ color: C.muted, fontSize: 12 }}>{sub}</span>}
      </div>
      <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 6, scrollbarWidth: "none" }}>
        {movies.map(m => (
          <Card key={m.id} movie={m} onClick={onSelect} onRate={onRate} userRating={userRatings?.[m.id]} />
        ))}
      </div>
    </div>
  );
}

// ── Hero Banner ───────────────────────────────────────────────────────────────
function Hero({ movie, onSelect, onRate, userRating }) {
  const [loaded, setLoaded] = useState(false);
  if (!movie) return null;

  return (
    <div style={{
      position: "relative", borderRadius: 22, overflow: "hidden",
      marginBottom: 48, height: 390, cursor: "pointer",
      border: `1px solid ${movie.accent}33`,
      boxShadow: `0 24px 80px ${movie.accent}30`,
    }} onClick={() => onSelect(movie)}>
      {/* Backdrop image */}
      <img
        src={movie.backdrop || movie.poster} alt=""
        onLoad={() => setLoaded(true)}
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "center 20%",
          opacity: loaded ? 1 : 0, transition: "opacity 0.6s",
        }}
      />
      {/* Dark gradient */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(90deg, rgba(7,9,15,0.97) 0%, rgba(7,9,15,0.7) 52%, rgba(7,9,15,0.15) 100%)`,
      }} />
      {/* Subtle color tint */}
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at 80% 50%, ${movie.accent}12 0%, transparent 60%)`,
      }} />

      {/* Content */}
      <div style={{
        position: "absolute", inset: 0, display: "flex",
        alignItems: "center", padding: "0 48px", gap: 36,
      }}>
        {/* Poster inset */}
        <div style={{
          width: 148, height: 220, borderRadius: 16, overflow: "hidden",
          flexShrink: 0, boxShadow: `0 20px 60px ${movie.accent}55`,
          border: `2px solid ${movie.accent}66`,
        }}>
          <img src={movie.poster} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>

        <div style={{ flex: 1, maxWidth: 480 }}>
          {/* AI badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: `${movie.accent}18`, border: `1px solid ${movie.accent}50`,
            borderRadius: 24, padding: "6px 16px", marginBottom: 18,
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
              background: movie.accent, boxShadow: `0 0 10px ${movie.accent}`,
              display: "inline-block", animation: "blink 2s infinite",
            }} />
            <span style={{
              color: movie.accent, fontSize: 11, fontWeight: 800,
              letterSpacing: "0.12em", fontFamily: C.mono,
            }}>AI PICK FOR YOU</span>
          </div>

          <h1 style={{
            color: C.text, fontSize: 36, fontWeight: 900,
            margin: "0 0 10px", fontFamily: C.font,
            letterSpacing: "-0.04em", lineHeight: 1.1,
            textShadow: "0 2px 24px rgba(0,0,0,0.6)",
          }}>{movie.title}</h1>

          <div style={{ color: C.muted, fontSize: 13, marginBottom: 14, fontFamily: C.mono }}>{movie.year}</div>

          <div style={{ display: "flex", gap: 7, marginBottom: 18, flexWrap: "wrap" }}>
            {movie.genres.split("|").map(g => <Chip key={g} label={g} color={movie.accent} />)}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22 }}>
            <span style={{ color: C.gold, fontSize: 20, lineHeight: 1 }}>★</span>
            <span style={{ color: C.text, fontSize: 18, fontWeight: 800, fontFamily: C.mono }}>{movie.rating}</span>
            <span style={{ color: C.muted, fontSize: 13 }}>/ 5.0</span>
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button onClick={e => { e.stopPropagation(); onSelect(movie); }} style={{
              background: movie.accent, border: "none", borderRadius: 12,
              color: "#000", padding: "11px 28px", fontSize: 13,
              fontWeight: 800, cursor: "pointer", fontFamily: C.font,
              boxShadow: `0 8px 28px ${movie.accent}55`,
              letterSpacing: "0.02em",
            }}>▶ View Details</button>
            <div onClick={e => e.stopPropagation()}>
              <Stars value={userRating || 0} onChange={r => onRate(movie.id, r)} size={20} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Movie Modal ───────────────────────────────────────────────────────────────
function Modal({ movie, onClose, onRate, userRating, userRatings }) {
  const sim = getSimilar(movie.id, 6);

  useEffect(() => {
    const h = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: "rgba(4,6,12,0.92)", backdropFilter: "blur(20px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }} onClick={onClose}>
      <div style={{
        background: C.s1, borderRadius: 24, overflow: "hidden",
        width: "min(820px,96vw)", maxHeight: "90vh", overflowY: "auto",
        border: `1px solid ${movie.accent}44`,
        boxShadow: `0 40px 120px ${movie.accent}30, 0 0 0 1px ${C.border}`,
      }} onClick={e => e.stopPropagation()}>
        {/* Backdrop */}
        <div style={{ position: "relative", height: 320, overflow: "hidden" }}>
          <img src={movie.backdrop || movie.poster} alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
          <div style={{
            position: "absolute", inset: 0,
            background: `linear-gradient(to bottom, rgba(7,9,15,0.1) 0%, ${C.s1} 100%)`,
          }} />
          {/* Poster inset */}
          <div style={{
            position: "absolute", bottom: -55, left: 36,
            width: 110, height: 165, borderRadius: 14,
            overflow: "hidden", border: `3px solid ${C.s1}`,
            boxShadow: `0 12px 40px ${movie.accent}55`,
          }}>
            <img src={movie.poster} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          {/* Close */}
          <button onClick={onClose} style={{
            position: "absolute", top: 16, right: 16,
            background: "rgba(0,0,0,0.65)", backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.1)", borderRadius: "50%",
            width: 38, height: 38, color: C.text, fontSize: 20, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>×</button>
        </div>

        <div style={{ padding: "70px 36px 36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <h2 style={{ color: C.text, fontSize: 26, fontWeight: 900, margin: "0 0 6px", fontFamily: C.font, letterSpacing: "-0.03em" }}>
                {movie.title}
              </h2>
              <div style={{ color: C.muted, fontSize: 12, fontFamily: C.mono }}>{movie.year}</div>
            </div>
            <div style={{
              background: C.s2, borderRadius: 14, padding: "12px 20px",
              border: `1px solid ${C.border}`, textAlign: "center",
            }}>
              <div style={{ color: C.gold, fontSize: 28, fontWeight: 900, fontFamily: C.mono, lineHeight: 1 }}>★ {movie.rating}</div>
              <div style={{ color: C.muted, fontSize: 10, marginTop: 4, letterSpacing: "0.1em" }}>SCORE</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 24 }}>
            {movie.genres.split("|").map(g => <Chip key={g} label={g} color={movie.accent} />)}
          </div>

          <div style={{
            background: C.s2, borderRadius: 14, padding: "18px 22px", marginBottom: 28,
            border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ color: C.muted, fontSize: 11, marginBottom: 10, letterSpacing: "0.08em", fontFamily: C.mono }}>RATE THIS FILM</div>
              <Stars value={userRating || 0} onChange={r => onRate(movie.id, r)} size={24} />
            </div>
            {userRating && (
              <div style={{ color: C.gold, fontSize: 13, fontWeight: 700, fontFamily: C.mono }}>
                {userRating} / 5 ★
              </div>
            )}
          </div>

          {sim.length > 0 && (
            <>
              <h3 style={{ color: C.text, fontSize: 15, fontWeight: 700, marginBottom: 14, fontFamily: C.font }}>Similar Films</h3>
              <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 6, scrollbarWidth: "none" }}>
                {sim.map(m => (
                  <Card key={m.id} movie={m} width={130}
                    onRate={onRate} userRating={userRatings?.[m.id]} onClick={() => {}} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({ active, onNav, ratedCount }) {
  const items = [
    { id: "home",     icon: "⬡", label: "Home" },
    { id: "trending", icon: "◉", label: "Trending" },
    { id: "discover", icon: "◎", label: "Discover" },
    { id: "mylist",   icon: "◇", label: "My List", count: ratedCount },
  ];

  return (
    <div style={{
      width: 228, background: C.s1, borderRight: `1px solid ${C.border}`,
      display: "flex", flexDirection: "column", flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: "28px 24px 30px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 5 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: `linear-gradient(135deg, ${C.gold}, #ff6535)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 900, fontSize: 16, color: "#000",
            boxShadow: `0 4px 18px ${C.goldGlow}`,
          }}>C</div>
          <div style={{
            fontSize: 22, fontWeight: 900, color: C.text,
            fontFamily: C.font, letterSpacing: "-0.05em",
          }}>CINE<span style={{ color: C.gold }}>AI</span></div>
        </div>
        <div style={{ color: C.dim, fontSize: 9, letterSpacing: "0.2em", paddingLeft: 46, fontFamily: C.mono }}>
          POWERED BY ML
        </div>
      </div>

      {/* Nav */}
      <div style={{ flex: 1 }}>
        {items.map(item => {
          const on = active === item.id;
          return (
            <button key={item.id} onClick={() => onNav(item.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 13,
              padding: "12px 24px", background: on ? C.s2 : "transparent",
              border: "none", borderLeft: `3px solid ${on ? C.gold : "transparent"}`,
              color: on ? C.text : C.muted, cursor: "pointer", fontSize: 14,
              fontWeight: on ? 700 : 400, fontFamily: C.font, textAlign: "left",
              transition: "all 0.14s",
            }}>
              <span style={{ fontSize: 16, color: on ? C.gold : C.dim }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.count > 0 && (
                <span style={{
                  background: C.gold, color: "#000", borderRadius: 10,
                  padding: "1px 7px", fontSize: 10, fontWeight: 900,
                }}>{item.count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Stats */}
      <div style={{ padding: "18px 24px 26px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ color: C.dim, fontSize: 9, letterSpacing: "0.18em", marginBottom: 12, fontFamily: C.mono }}>
          ENGINE
        </div>
        {[["Model", "SVD+Cosine"], ["Films", `${MOVIE_DATA.length}`], ["User", "#42"]].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ color: C.dim, fontSize: 11 }}>{k}</span>
            <span style={{ color: C.muted, fontSize: 11, fontFamily: C.mono }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function CineAI() {
  const [page, setPage] = useState("home");
  const [ratings, setRatings] = useState({});
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  const rate = useCallback((id, r) => {
    setRatings(p => ({ ...p, [id]: r }));
    const m = MOVIE_DATA.find(x => x.id === id);
    setToast(`"${m?.title}" rated ${r}★`);
    setTimeout(() => setToast(null), 2800);
  }, []);

  const recs = getRecs(ratings, 12);
  const trending = getTrending(14);
  const searchRes = search ? MOVIE_DATA.filter(m => m.title.toLowerCase().includes(search.toLowerCase())) : [];
  const myList = Object.entries(ratings).map(([id, r]) => ({ ...MOVIE_DATA.find(m => m.id === +id), userRating: r })).filter(Boolean);

  const hero = recs[0] || MOVIE_DATA[0];

  return (
    <div style={{ display: "flex", height: "100vh", background: C.bg, fontFamily: C.font, overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800;900&family=JetBrains+Mono:wght@400;700;800&display=swap" rel="stylesheet" />
      <style>{`
        *{box-sizing:border-box;}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-track{background:${C.bg};}
        ::-webkit-scrollbar-thumb{background:${C.s3};border-radius:4px;}
        input{transition:border-color 0.2s;}
        input::placeholder{color:${C.muted};}
        @keyframes blink{0%,100%{opacity:1;box-shadow:0 0 10px currentColor;}50%{opacity:0.35;box-shadow:none;}}
        @keyframes slideUp{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
      `}</style>

      <Sidebar active={page} onNav={setPage} ratedCount={myList.length} />

      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Header */}
        <div style={{
          position: "sticky", top: 0, zIndex: 500,
          background: "rgba(7,9,15,0.94)", backdropFilter: "blur(24px)",
          borderBottom: `1px solid ${C.border}`,
          padding: "14px 36px", display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div style={{ color: C.text, fontSize: 17, fontWeight: 800, letterSpacing: "-0.02em" }}>
              {page === "home" && "Good evening 👋"}
              {page === "trending" && "🔥 Trending Now"}
              {page === "discover" && "✦ Discover"}
              {page === "mylist" && "◇ My List"}
            </div>
            <div style={{ color: C.muted, fontSize: 11, marginTop: 2, fontFamily: C.mono }}>
              {page === "home" && `${Object.keys(ratings).length} rated · ${recs.length} picks`}
              {page === "trending" && "Highest rated films"}
              {page === "discover" && "Browse by genre"}
              {page === "mylist" && `${myList.length} films`}
            </div>
          </div>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: C.muted, fontSize: 15, pointerEvents: "none" }}>⌕</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search films…"
              style={{
                background: C.s2, border: `1px solid ${C.border}`, borderRadius: 12,
                padding: "10px 16px 10px 38px", color: C.text, fontSize: 13, width: 260, outline: "none",
                fontFamily: C.font,
              }}
              onFocus={e => e.target.style.borderColor = C.gold}
              onBlur={e => e.target.style.borderColor = C.border}
            />
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "36px 36px 80px" }}>
          {search && (
            <div style={{ animation: "slideUp 0.2s ease" }}>
              <div style={{ color: C.muted, fontSize: 13, marginBottom: 22 }}>
                <span style={{ color: C.text, fontWeight: 700 }}>{searchRes.length}</span> results for "{search}"
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
                {searchRes.map(m => <Card key={m.id} movie={m} userRating={ratings[m.id]} onRate={rate} onClick={setSelected} />)}
                {!searchRes.length && <div style={{ color: C.muted }}>No films found.</div>}
              </div>
            </div>
          )}

          {!search && page === "home" && (
            <>
              <Hero movie={hero} onSelect={setSelected} onRate={rate} userRating={ratings[hero?.id]} />

              {/* Algorithm pills */}
              <div style={{ display: "flex", gap: 14, marginBottom: 48, flexWrap: "wrap" }}>
                {[
                  { label: "Collaborative Filter", sub: "SVD matrix factorization", color: "#5b9cf6", icon: "⊞" },
                  { label: "Cosine Similarity",    sub: "Genre & year vectors",      color: "#26d4c8", icon: "⊗" },
                  { label: "Trending Score",       sub: "Recency-weighted decay",    color: C.gold,   icon: "⊕" },
                ].map(a => (
                  <div key={a.label} style={{
                    flex: 1, minWidth: 170, background: C.s1, borderRadius: 14,
                    padding: "13px 18px", border: `1px solid ${a.color}28`,
                    borderLeft: `3px solid ${a.color}`,
                    display: "flex", alignItems: "center", gap: 12,
                  }}>
                    <span style={{ fontSize: 22, color: a.color, lineHeight: 1 }}>{a.icon}</span>
                    <div>
                      <div style={{ color: a.color, fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", fontFamily: C.mono }}>{a.label.toUpperCase()}</div>
                      <div style={{ color: C.muted, fontSize: 11, marginTop: 3 }}>{a.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <Row title="🤖 Recommended For You" sub="Collaborative filtering"
                movies={recs} onSelect={setSelected} onRate={rate} userRatings={ratings} />
              <Row title="🔥 Trending Now" sub="Top-rated picks"
                movies={trending.slice(0, 12)} onSelect={setSelected} onRate={rate} userRatings={ratings} />
              {myList.length > 0 && (
                <Row title="✦ Because You Watched" sub={myList.at(-1)?.title}
                  movies={getSimilar(myList.at(-1)?.id, 10)}
                  onSelect={setSelected} onRate={rate} userRatings={ratings} />
              )}
            </>
          )}

          {!search && page === "trending" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(175px,1fr))", gap: 22 }}>
              {[...MOVIE_DATA].sort((a, b) => b.rating - a.rating).map((m, i) => (
                <div key={m.id} style={{ position: "relative" }}>
                  <div style={{
                    position: "absolute", top: -9, left: -9, zIndex: 10,
                    background: i < 3 ? C.gold : C.s3,
                    color: i < 3 ? "#000" : C.muted,
                    borderRadius: "50%", width: 28, height: 28,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, fontWeight: 900, border: `2px solid ${C.bg}`,
                    fontFamily: C.mono,
                  }}>#{i + 1}</div>
                  <Card movie={m} userRating={ratings[m.id]} onRate={rate} onClick={setSelected} width="100%" />
                </div>
              ))}
            </div>
          )}

          {!search && page === "discover" && (
            GENRES.filter(g => MOVIE_DATA.some(m => m.genres.includes(g))).map(g => (
              <Row key={g} title={g}
                movies={MOVIE_DATA.filter(m => m.genres.includes(g)).slice(0, 8)}
                onSelect={setSelected} onRate={rate} userRatings={ratings} />
            ))
          )}

          {!search && page === "mylist" && (
            myList.length === 0
              ? (
                <div style={{ textAlign: "center", paddingTop: 110 }}>
                  <div style={{ fontSize: 52, opacity: 0.2, marginBottom: 16 }}>◇</div>
                  <div style={{ color: C.muted, fontSize: 15 }}>Rate movies to build your list</div>
                  <div style={{ color: C.dim, fontSize: 12, marginTop: 8 }}>Click ★ on any film card</div>
                </div>
              )
              : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
                  {myList.map(m => <Card key={m.id} movie={m} userRating={m.userRating} onRate={rate} onClick={setSelected} />)}
                </div>
              )
          )}
        </div>
      </div>

      {selected && (
        <Modal movie={selected} onClose={() => setSelected(null)}
          onRate={rate} userRating={ratings[selected.id]} userRatings={ratings} />
      )}

      {toast && (
        <div style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 9999,
          background: C.s2, border: `1px solid ${C.gold}44`,
          borderRadius: 14, padding: "12px 22px", color: C.text,
          fontSize: 13, fontWeight: 600, fontFamily: C.font,
          boxShadow: `0 12px 40px rgba(0,0,0,0.7)`,
          animation: "slideUp 0.25s ease",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <span style={{ color: C.gold }}>✓</span> {toast}
        </div>
      )}
    </div>
  );
}
