// constants.js — the "design decisions" file.
// Anything that more than one chart must agree on lives here, so the scatterplot, bar chart,
// line chart and legend can never drift apart (one source of truth).

import { scaleSqrt } from 'd3';   // D3 scale: maps a number range to another number range (square-root version)

// ---------------------------------------------------------------------------
// GENRES: the 7 categories of the `genre_group` column (5 genres + Other + Unknown).
// Why 7? Viewers cannot reliably tell more than ~7 hues apart (professor's feedback).
// Color HUE is used because genre is categorical with no order (expressiveness principle).
// PALETTE: Okabe-Ito based (color-blind safe). After a gray test showed several hues collapsing to the
// same gray, the hues were changed to differ in LIGHTNESS too, and each genre ALSO has its own SHAPE,
// so genre never depends on color alone (accessibility).
//   key   = exactly the text stored in albums_clean.json
//   label = shorter text shown on screen
//   color = fill color. "Other" and "Unknown" are muted grays on purpose: they are
//           catch-all buckets, so they should not compete with the five real genres.
// The array order is also the display order (most albums first, catch-alls last).
// ---------------------------------------------------------------------------
export const GENRES = [
  { key: 'Punk/Post-Punk/New Wave/Power Pop',   label: 'Punk / New Wave',     color: '#d55e00', shape: 'triangle' },
  { key: 'Soul/Gospel/R&B',                      label: 'Soul / Gospel / R&B', color: '#e8b400', shape: 'diamond' },
  { key: 'Blues/Blues Rock',                     label: 'Blues',               color: '#1f4e9e', shape: 'square' },
  { key: 'Country/Folk/Country Rock/Folk Rock',  label: 'Country / Folk',      color: '#00796b', shape: 'cross' },
  { key: 'Indie/Alternative Rock',               label: 'Indie / Alternative', color: '#d68bbf', shape: 'star' },
  { key: 'Other',                                label: 'Other',               color: '#8f8f8f', shape: 'circle' },
  { key: 'Unknown',                              label: 'Unknown',             color: '#d3d0c4', shape: 'hexagon' },
];

// Look up a genre's color from its key, e.g. colorOf('Soul/Gospel/R&B') -> '#f0a202'.
// Object.fromEntries turns [[key, color], ...] into { key: color, ... } for fast lookup.
const COLOR_BY_KEY = Object.fromEntries(GENRES.map((g) => [g.key, g.color]));
export const colorOf = (genreKey) => COLOR_BY_KEY[genreKey] ?? '#c4bdaa';
const SHAPE_BY_KEY = Object.fromEntries(GENRES.map((g) => [g.key, g.shape]));
export const shapeOf = (genreKey) => SHAPE_BY_KEY[genreKey] ?? 'hexagon';

// Same idea for the short label.
const LABEL_BY_KEY = Object.fromEntries(GENRES.map((g) => [g.key, g.label]));
export const labelOf = (genreKey) => LABEL_BY_KEY[genreKey] ?? genreKey;

// ---------------------------------------------------------------------------
// GENDERS: options for the gender filter.
//   match = which raw `artist_gender` values the option keeps. null means "keep everything".
// "Mixed" is my label for the dataset's "Male/Female" value (bands with members of both).
// ---------------------------------------------------------------------------
export const GENDERS = [
  { key: 'All',    match: null },
  { key: 'Female', match: ['Female'] },
  { key: 'Male',   match: ['Male'] },
  { key: 'Mixed',  match: ['Male/Female'] },
];

// ---------------------------------------------------------------------------
// DOT SIZE: Spotify popularity -> circle radius.
// Stevens' power law: people judge AREA imprecisely, so size is only a SECONDARY channel.
// scaleSqrt makes radius proportional to the square root of the value, which makes the
// circle's AREA proportional to the value (doubling popularity doubles the area).
//   domain [0, 100]  = Spotify popularity is defined on a 0-100 scale
//   range  [0, 9]    = radius in pixels (was 14; smaller dots overlap less)
// ---------------------------------------------------------------------------
export const radius = scaleSqrt().domain([0, 100]).range([0, 9]);

// 18 albums have no Spotify popularity. They get a fixed small radius and are drawn hollow,
// so "missing" is visibly different from "low popularity".
export const MISSING_RADIUS = 3.5;

// Rank axes: both lists have 500 albums, rank 1 = best.
export const RANK_MIN = 1;
export const RANK_MAX = 500;

// Peer feedback: dots at rank 500 spilled over the plot edge, because the axis ended exactly at 500 and a
// dot has width. The scales now run from (1 - RANK_PAD) to (500 + RANK_PAD), which adds empty margin
// inside the frame. The tick labels and the y = x diagonal are unchanged.
export const RANK_PAD = 18;

// ---------------------------------------------------------------------------
// BRUSHING HELPERS (used by App.jsx to turn a drag selection into "which albums are selected").
// A "brush" is a rectangle dragged on the scatterplot, stored in DATA units (rank numbers), not pixels,
// so it stays correct if the window is resized: { x0, x1, y0, y1 } = 2003-rank range and 2020-rank range.
// A "year range" is the span dragged on the line chart: [firstYear, lastYear].
// Both return true when nothing is selected (null), so "no selection" means "keep everything".
// ---------------------------------------------------------------------------
export const inBrush = (a, b) =>
  b == null || (a.rank_2003 >= b.x0 && a.rank_2003 <= b.x1 && a.rank_2020 >= b.y0 && a.rank_2020 <= b.y1);

export const inYears = (a, r) => r == null || (a.release_year >= r[0] && a.release_year <= r[1]);
