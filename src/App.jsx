// App.jsx — the top-level component. It does three jobs:
//   1. loads the data,
//   2. owns the SHARED STATE (the current filters) that every chart reads,
//   3. lays out the dashboard exactly like the sketch.
//
// Sketch layout (top to bottom):
//   title  ->  filter bar  ->  [ scatterplot | bar chart over line chart ]  ->  legend
// One thick border (.frame) encloses everything  (Gestalt: enclosure).

import { useMemo, useState } from 'react';
import { useAlbums } from './hooks/useAlbums.js';
import { GENDERS, inBrush, inYears } from './constants.js';
import Panel from './components/Panel.jsx';
import FilterBar from './components/FilterBar.jsx';
import Legend from './components/Legend.jsx';
import Scatterplot from './components/Scatterplot.jsx';
import BarChart from './components/BarChart.jsx';
import LineChart from './components/LineChart.jsx';

export default function App() {
  // ---- Data ----
  const { albums, loading, error } = useAlbums();   // albums = array of 326 objects from the JSON

  // ---- Shared state: what the user has chosen in the filter bar ----
  // When either value changes, React re-renders App and everything below it.
  const [genre, setGenre] = useState('All');        // 'All' or a genre_group key
  const [gender, setGender] = useState('All');      // 'All' | 'Female' | 'Male' | 'Mixed'

  // ---- Linked selections (brushing): drag on the scatterplot or on the line chart ----
  // brush     = rectangle drawn on the scatterplot, in rank units: { x0, x1, y0, y1 } or null
  // yearRange = span dragged on the line chart: [firstYear, lastYear] or null
  // They live HERE (not inside the charts) so every chart can read them: that is the cross-view link.
  const [brush, setBrush] = useState(null);
  const [yearRange, setYearRange] = useState(null);

  // ---- Derived data: which albums pass ALL the filters and selections? ----
  // We store only their ids in a Set (fast "is this id in here?" checks).
  // useMemo recomputes this only when its inputs change. Two sets come out of one pass:
  //   activeIds = passes genre + gender + scatterplot brush + year range  (scatterplot, bar chart, readout)
  //   lineIds   = passes everything EXCEPT the year range                 (the line chart itself, so the
  //               curves keep their full shape while you drag a year range on them)
  const { activeIds, lineIds } = useMemo(() => {
    const genderRule = GENDERS.find((o) => o.key === gender);          // e.g. { key:'Female', match:['Female'] }
    const active = new Set();
    const line = new Set();
    for (const a of albums) {
      const genreOk = genre === 'All' || a.genre_group === genre;       // genre filter
      const genderOk = genderRule.match === null || genderRule.match.includes(a.artist_gender);  // gender filter
      if (genreOk && genderOk && inBrush(a, brush)) {                   // everything except the year range
        line.add(a.id);
        if (inYears(a, yearRange)) active.add(a.id);                    // ...and now also the year range
      }
    }
    return { activeIds: active, lineIds: line };
  }, [albums, genre, gender, brush, yearRange]);

  // ---- Summary numbers for the header readout (also computed from the filtered albums) ----
  const stats = useMemo(() => {
    const shown = albums.filter((a) => activeIds.has(a.id));
    return {
      total: shown.length,
      rose: shown.filter((a) => a.direction === 'rose').length,
      fell: shown.filter((a) => a.direction === 'fell').length,
    };
  }, [albums, activeIds]);

  // Put every filter back to its starting value.
  const resetAll = () => {
    setGenre('All');
    setGender('All');
    setBrush(null);        // also clear the two drag selections
    setYearRange(null);
  };

  // ---- Early returns while data is loading or failed ----
  if (loading) return <div className="message">Loading albums…</div>;
  if (error) {
    return (
      <div className="message message--error">
        Could not load data/albums_clean.json ({error}). Check that the file is in public/data/.
      </div>
    );
  }

  // ---- The dashboard ----
  return (
    <main className="frame">
      {/* ===== Title band ===== */}
      <header className="masthead">
        <div>
          <p className="masthead__kicker"> Compare two lists, see what moved!</p>
          <h1 className="masthead__title">
            Rolling Stone’s 500 Greatest Albums
            <span className="masthead__vs">2003 <i>vs</i> 2020</span>
          </h1>
        </div>

        {/* Live readout: changes with the filters */}
        <dl className="readout">
          <div><dt>albums shown</dt><dd>{stats.total}</dd></div>
          <div><dt>rose ▲</dt><dd>{stats.rose}</dd></div>
          <div><dt>fell ▼</dt><dd>{stats.fell}</dd></div>
        </dl>
      </header>

      {/* ===== Context strip: why this exists and where the data comes from ===== */}
     

      {/* ===== Filter band ===== */}
      <FilterBar
        genre={genre}
        onGenre={setGenre}
        gender={gender}
        onGender={setGender}
        onReset={resetAll}
      />

      {/* ===== Three views in a CSS grid: scatterplot spans both rows on the left ===== */}
      <div className="dash">
        <Panel
          className="dash__scatter"
          tag="Q1"
          title="Which albums moved most, and which genres were they?"
          subtitle="↖ best = top-left · x→ 2003 rank · y↓ 2020 rank · color + shape = genre · area = popularity · ▭ drag to select"
        >
          {/* brush + onBrush: the scatterplot reports the rectangle the user drags; App stores it */}
          <Scatterplot albums={albums} activeIds={activeIds} brush={brush} onBrush={setBrush} />
        </Panel>

        <Panel
          className="dash__bar"
          tag="Q2"
          title="Which genres dominate, and how does that change for female artists?"
          subtitle="▰ albums by genre · outline = all albums · select a bar to filter"
        >
          {/* selectedGenre + onSelectGenre let a click on a bar change the SAME genre filter the chips use */}
          <BarChart
            albums={albums}
            activeIds={activeIds}
            selectedGenre={genre}
            onSelectGenre={setGenre}
          />
        </Panel>

        <Panel
          className="dash__line"
          tag="Q3"
          title="Were the albums that rose released more recently than those that fell?"
          subtitle="x = release year · │ = median release year · ↔ drag to select years"
        >
          {/* lineIds (not activeIds): the curves ignore the year selection so the whole shape stays visible */}
          <LineChart albums={albums} activeIds={lineIds} yearRange={yearRange} onYearRange={setYearRange} />
        </Panel>
      </div>

      {/* ===== Legend band ===== */}
      <Legend />
    </main>
  );
}
