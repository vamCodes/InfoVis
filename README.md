# Rolling Stone's 500 Greatest Albums: 2003 vs 2020 (InfoWiz)

**Author:** Shivam Singh<br>
**Email:** ss21645@nyu.edu<br>
**NetID:** ss21645<br>
**Course:** Information Visualization, NYU Tandon

[Open the hosted dashboard](https://vamcodes.github.io/InfoVis/) (no install needed)

InfoWiz compares Rolling Stone's 2003 and 2020 "500 Greatest Albums" lists through three linked views. It focuses on the 326 albums that appear on both lists and explores rank movement, genre representation, and release-year patterns.

**Headline findings (326 albums on both lists):** 153 rose, 172 fell, 1 unchanged. Risers have a median release year of 1983 vs 1972 for fallers. These are patterns in the data, not explanations of why the voters changed their minds.

## Quick start

Requires Node.js 18 or newer. Python is only needed if you want to rebuild the data.

```bash
git clone https://github.com/vamCodes/InfoVis.git
cd InfoVis
npm ci
npm run dev        # prints a local URL (usually http://localhost:5173/); open it
```

Production build and preview:

```bash
npm run build
npm run preview
```

## Dependencies

| Part | Tool | Version | Where declared |
|------|------|---------|----------------|
| App | React, React DOM | ^18.3.1 | `package.json` |
| Charts | D3 (scales and math; React draws the SVG) | ^7.9.0 | `package.json` |
| Build | Vite ^5.4.11, @vitejs/plugin-react ^4.3.4 | see left | `package.json` |
| Data cleaning | Python 3.9+, pandas | >=2.0 | `requirements.txt` |

## Example usage

1. Open the dashboard. The scatterplot shows every album; dots **above** the dashed diagonal rose in 2020, dots **below** it fell.
2. Click the **Female** artist-gender button: 33 albums remain, 23 of them rose.
3. Click a genre bar (for example **Soul / Gospel / R&B**) to filter all three views.
4. Drag a box on empty space in the scatterplot (the top-left corner, ranks 1-100 on both axes) to select the 60 albums that were top 100 in both years.
5. Drag across 1960-1969 on the line chart to see that 12 albums from that decade rose and 52 fell.
6. Press **Reset** to return to the full dataset. Keyboard users can Tab to a dot and use the arrow keys to move between albums.

## Research questions

1. Which albums moved up or down the most between the 2003 and 2020 rankings, and which genres were they?
2. Which genres are most represented, and how does that change when filtering to female artists?
3. Were the albums that rose in rank released more recently than the ones that fell?

## Dashboard views and interactions

- **Scatterplot:** 2003 rank on the x-axis, 2020 rank on the y-axis, a diagonal for no rank change, genre shown by both color and shape, and Spotify popularity shown by mark size. Rank 1 is best on both axes, so the top-left is the best-ranked region. Focus a point with the keyboard to view its album details; arrow keys move between points.
- **Genre bar chart:** number of albums in each grouped genre. Select a bar to filter the other views.
- **Release-year line chart:** yearly counts for albums that rose and fell. Both series use ink-colored marks: a solid line with an up triangle marks albums that rose, and a dashed line with a down triangle marks albums that fell. Median-year markers support comparison.
- **Linked brushing:** drag a box on empty space in the scatterplot to select albums; the bar chart, line chart and counters update. Drag across the line chart to select a span of release years; the scatterplot and bar chart update. Click once (or Reset) to clear a selection.
- **Shared filters:** genre and artist-gender controls update all three views. Reset returns to the full dataset.

## Peer feedback and changes

Peer feedback led to clearer rank-direction labels, genre shapes alongside color, keyboard access to album details, shorter question subtitles, and a more visible key on the release-year chart. The rise/fall series are distinguished by line pattern and direction symbols, with both shown in ink. The genre shape mapping is repeated in the scatterplot, legend, and genre filter chips.

The review also identified interpretation issues: one response said more 1960s albums rose, although 12 rose and 52 fell; another selected Punk / New Wave as the most common genre in the top-100-in-both-years region, where the counts are Other 18, Unknown 15, and Punk / New Wave 5. Brushing has now been added to both charts (see below), so those two selection tasks should be retested with peers and the results added to the final report.

## Reports

- [Usability Test Report (PDF)](reports/User_testaibility.pdf)
- [Reflection Report (PDF)](reports/reflection%20report.pdf)

The reports use `ieeeconf.cls` v1.1. They can be compiled in Overleaf when that class file is available in the project.

## Screenshots

### Dashboard overview

![Dashboard overview with all three charts and genre encodings](docs/screenshots/01-dashboard-overview.png)

### Female artist filter and album detail

![Dashboard with the female artist filter and an album detail tooltip](docs/screenshots/02-female-filter.png)

## Data

The source dataset contains 691 albums and 21 columns covering the 2003, 2012, and 2020 lists (raw copy: `data/rolling_stone.csv`). The dashboard uses the 326 albums that have both a 2003 and a 2020 rank. The cleaned dashboard data is `public/data/albums_clean.json` (326 rows), rebuilt by `scripts/clean_data.py` (see [Reproduce the data](#reproduce-the-data)).

The project uses rank, genre, Spotify popularity, release year, artist gender, and derived rank-change direction. Genre is grouped into the five most represented categories, Other, and Unknown. Missing Spotify popularity is shown as a hollow mark.

**Sources:** [TidyTuesday Rolling Stone Album Rankings, 2024-05-07](https://rfordatascience.github.io/tidytuesday/data/2024/2024-05-07/readme.html); [The Pudding's Rolling Stone rankings essay](https://pudding.cool/2024/03/greatest-music/).

## Visualization principles

- **Cleveland and McGill:** rank comparisons use position on aligned axes; the bar chart uses length on a common baseline.
- **Stevens' power law:** a square-root radius scale makes circle area proportional to Spotify popularity, which remains a secondary encoding.
- **Gestalt proximity, enclosure, and similarity:** the bar and line charts are grouped together, a common border encloses the dashboard, and repeated genre colors and shapes connect views.
- **Visual hierarchy and data-ink:** the scatterplot is the largest view because rank movement is the primary question; light gridlines support reading without competing with marks.

## Reproduce the data

The dashboard reads `public/data/albums_clean.json`. To rebuild it from the raw TidyTuesday file:

```bash
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python scripts/clean_data.py
```

The script keeps the 326 albums with both ranks, recomputes `rank_change` as rank_2003 minus rank_2020 (the source `differential` column fills missing ranks with 501, so it is not used), adds `direction`, fixes the "Blues/Blues ROck" typo, labels blank genres "Unknown", and groups genres into the five largest plus Other and Unknown. It checks the row count and rank range, and the output matches the committed JSON exactly.

## Project structure

```
src/App.jsx            shared state (genre, gender, brush, year range) and layout
src/constants.js       genre colors/shapes, size scale, brush helpers (single source of truth)
src/components/        Scatterplot, BarChart, LineChart, FilterBar, Legend, GenreMark
src/hooks/             useAlbums (loads the JSON)
scripts/clean_data.py  rebuilds the cleaned data from the raw CSV
data/rolling_stone.csv raw TidyTuesday data (691 rows x 21 columns)
public/data/           albums_clean.json (326 rows used by the app)
reports/               usability test and reflection reports
docs/screenshots/      dashboard screenshots
```

## Accessibility

Genre is encoded by color and shape together (Okabe-Ito based palette, checked in grayscale), so it never depends on color alone. Rise and fall in the line chart use line pattern and marker direction, not hue. Album details are available on keyboard focus as well as hover.

## Limitations

- Half the dots are gray: Other (90) plus Unknown (74) is 164 of 326 albums.
- Only 33 albums are by female artists, so that result is suggestive, not conclusive.
- Release years stop at 2003, so the line chart cannot speak about newer albums.
- Spotify popularity is a snapshot, not popularity in 2003 or 2020.
- Usability testing involved two peers; brushing was added afterward and has not been retested.

## Deploy

The GitHub Actions workflow at `.github/workflows/deploy.yml` builds and deploys the site to GitHub Pages when changes are pushed to `main`. Check the repository's **Actions** tab for the deployment status.

## AI assistance

Claude and Codex assisted with clarifying visualization concepts, exploring encodings, and implementing and revising the dashboard. I selected the dataset and topic, formulated the research questions, and reviewed the work using course materials and peer feedback.
