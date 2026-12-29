# @dojo-ng/chart

`<dj-chart>` — A themeable, accessible SVG chart.

Part of [Dojo NG](../../README.md), a framework-agnostic web component library built on Lit. BSD-3-Clause.

Set `data` (an array of rows) and `series`. The chart is built on D3's scales and shapes, but the SVG is real DOM owned by the component, so you can theme it with `--dj-*` tokens and `::part()`, and assistive technology can read it. It is not a form control.

## Install

```bash
npm install @dojo-ng/chart
```

## Usage

Import the package to register the custom element, then use the tag.

Set `data` (array of rows), `series` (one entry per plotted value), and `category-key` (the x accessor). `type` picks the default mark; set `stacked` to stack bars or areas. The chart is responsive, themes via the `--dj-chart-1..8` ramp, and ships a visually-hidden data table plus `role="img"` summary for assistive tech.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="c" type="bar" category-key="month" label="Monthly revenue" show-grid x-label="Month" y-label="USD (k)"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const c = document.getElementById("c");
  c.series = [{ key: "revenue", label: "Revenue" }, { key: "target", label: "Target" }];
  c.data = [
    { month: "Jan", revenue: 42, target: 40 },
    { month: "Feb", revenue: 50, target: 45 },
    { month: "Mar", revenue: 47, target: 48 },
  ];
  c.addEventListener("dj-hover", (e) => console.log(e.detail.category));
</script>
```

## Chart types

`type` selects the mark:

- Cartesian (`line`, `area`, `bar`) reads `category-key` for the x axis.
- X/Y (`scatter`, `bubble`) reads `x-key` for a numeric x, and `size-key` for the bubble radius.
- Radial (`pie`, `donut`) draws one series as slices by category.
- `stacked` stacks bars and areas. A series can override `type` to make a combination chart.

## Interaction

- `legend-toggle` lets users show and hide a series from its legend item.
- `brush` adds an overview strip below a cartesian chart for choosing the visible range of categories. Double-click the strip to reset it.

## Live data

- `appendData()` adds rows without rebuilding the `data` array, for cheap live updates. `max-points` limits how many rows it keeps.

## Sizing

- The chart fills its container's width and takes its height from `--dj-chart-height` (default `18rem`). Set that property to resize it.
- A fixed `height` on a wrapper element does not limit the chart, and a wrapper shorter than the chart lets the legend overflow. The legend sits below the plot, inside that height.

## Accessibility

- A visually hidden data table is the accessible equivalent of the chart.
- The chart has `role="img"` and a generated summary.
- Animation follows `prefers-reduced-motion`.
- The series colors are the `--dj-chart-1` to `--dj-chart-8` tokens.

## Properties

`↻` marks an attribute reflected to the DOM; a dash means the property is set in JavaScript only.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `data` | — | `ChartDatum[]` | `[]` |
| `series` | — | `ChartSeries[]` | `[]` |
| `categoryKey` | category-key | `string` | `""` |
| `type` | type ↻ | `ChartType` | `"line"` |
| `orientation` | orientation ↻ | `"vertical" \| "horizontal"` | `"vertical"` |
| `stacked` | stacked | `boolean` | `false` |
| `showLegend` | show-legend | `boolean` | `true` |
| `showGrid` | show-grid | `boolean` | `true` |
| `xLabel` | x-label | `string` | — |
| `yLabel` | y-label | `string` | — |
| `yLabelRight` | y-label-right | `string` | — |
| `label` | label | `string` | — |
| `markers` | markers | `boolean` | `false` |
| `xKey` | x-key | `string` | `""` |
| `sizeKey` | size-key | `string` | — |
| `innerRadius` | inner-radius | `number` | — |
| `centerLabel` | center-label | `string` | — |
| `centerSubLabel` | center-sub-label | `string` | — |
| `legendToggle` | legend-toggle | `boolean` | `false` |
| `brush` | brush | `boolean` | `false` |
| `numberFormat` | — | `Intl.NumberFormatOptions` | — |
| `formatY` | — | `(value: number) => string` | — |
| `formatX` | — | `(category: string) => string` | — |
| `maxPoints` | max-points | `number` | `0` |
| `renderer` | renderer ↻ | `ChartRenderer` | `"svg"` |
| `missing` | missing ↻ | `MissingMode` | `"gap"` |
| `pointLabels` | point-labels | `boolean` | `false` |
| `formatPoint` | — | `(value: number, row: ChartDatum, series: ChartSeries) => string` | — |
| `yScale` | y-scale ↻ | `ScaleKind` | `"linear"` |
| `yScaleRight` | y-scale-right ↻ | `ScaleKind` | `"linear"` |
| `plugins` | — | `ChartPlugin[]` | `[]` |

## Slots

- `fallback`

## CSS parts

- `plot`
- `axis`
- `grid`
- `series`
- `bar`
- `line`
- `point`
- `slice`
- `legend`
- `legend-item`
- `brush-handle`
- `tooltip`
- `plot-canvas`
- `center-label`
- `center-sub-label`
- `point-labels`
- `point-label`
- `fallback`

## Events

- `dj-legend-toggle`: Detail `{ key, hidden }`.
- `dj-hover`: Detail `{ category }` or `null`; cartesian and radial.

## Methods

- `appendData(rows: ChartDatum[])`: Append rows without rebuilding `data` yourself: cheap live updates for streaming sources. Multiple calls within the same animation frame coalesce into a single `data` assignment. Trims from the front to `max-points` when set, and clears an active brush selection (its indices are into the pre-append data and would otherwise point at the wrong window).
- `toSvg(): string`: Serializes the current plot as a standalone SVG string: presentational styles inlined (no external stylesheet or theme tokens needed to render it correctly elsewhere) and, when the canvas renderer is actually in effect (`effectiveRendererNow`, never the raw `renderer` property — they differ whenever a fallback applies, and a chart that asked for canvas but fell back must not get an empty bitmap composited over it), its drawn bitmap composited in at the same position and stacking it renders on screen. `""` when the chart isn't {@link ready} (no data, zero measured size) — the same gate `render()` uses for its placeholder.
- `toPng(scale): Promise<Blob>`: Rasterizes {@link toSvg}'s output to a PNG `Blob` at `scale`× (default 2, for retina and for print). Rejects if the chart isn't {@link ready} ({@link toSvg} would return `""`).

## CSS custom properties

- `--dj-chart-height`: Overall chart height (width fills the container). Default `18rem`.
- `--dj-chart-label-size`: Point-label font size. Default `0.6875rem`.
- `--dj-chart-label-color`: Point-label text color; defaults to `--dj-color-text`.
- `--dj-chart-label-halo`: Point-label halo stroke; defaults to `--dj-color-background`.
- `--dj-chart-1`: Categorical series color 1. Default `#2563eb`.
- `--dj-chart-2`: Categorical series color 2. Default `#16a34a`.
- `--dj-chart-3`: Categorical series color 3. Default `#d97706`.
- `--dj-chart-4`: Categorical series color 4. Default `#dc2626`.
- `--dj-chart-5`: Categorical series color 5. Default `#7c3aed`.
- `--dj-chart-6`: Categorical series color 6. Default `#0891b2`.
- `--dj-chart-7`: Categorical series color 7. Default `#db2777`.
- `--dj-chart-8`: Categorical series color 8. Default `#65a30d`.

## Examples

### Stacked

Add `stacked` to stack the series (works for bars and areas). Each series takes a color from the theme ramp unless you set `color` on the series.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="s" type="bar" stacked category-key="month" label="Revenue by region"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const s = document.getElementById("s");
  s.series = [{ key: "west", label: "West" }, { key: "east", label: "East" }];
  s.data = [{ month: "Jan", west: 18, east: 14 }, { month: "Feb", west: 22, east: 16 }];
</script>
```

### Horizontal bars

Set `orientation="horizontal"` on a `bar` chart to put categories on the Y axis and values on the X axis; bars grow rightward from zero. Grouped and stacked both work. The `brush` and a secondary (right) axis are vertical-only, so they are ignored (with a console warning) when horizontal.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="h" type="bar" orientation="horizontal" category-key="team" label="Tickets by team" show-grid y-label="Tickets"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const h = document.getElementById("h");
  h.series = [{ key: "open", label: "Open" }, { key: "closed", label: "Closed" }];
  h.data = [
    { team: "Platform", open: 12, closed: 40 },
    { team: "Payments", open: 7, closed: 33 },
    { team: "Growth", open: 18, closed: 21 },
  ];
</script>
```

### Markers and number formatting

Add `markers` to show a point at each datum on line and area series. `numberFormat` (Intl options) formats the y-axis ticks and tooltip values, locale-aware via the document or ancestor `lang`; `formatY` and `formatX` take function overrides. Enter and update transitions honor `prefers-reduced-motion`.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="m" type="line" markers category-key="month" label="Monthly revenue" y-label="USD"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const m = document.getElementById("m");
  m.series = [{ key: "revenue", label: "Revenue" }];
  m.numberFormat = { style: "currency", currency: "USD", maximumFractionDigits: 0 };
  m.data = [
    { month: "Jan", revenue: 42000 },
    { month: "Feb", revenue: 50000 },
    { month: "Mar", revenue: 47000 },
  ];
</script>
```

### Scatter and bubble

`type="scatter"` plots a numeric `x-key` against each series value on linear axes. `type="bubble"` adds a `size-key` that area-encodes the radius. Each point gets a tooltip; the accessible table uses the x value as its row header.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="sc" type="bubble" x-key="spend" size-key="deals" label="Spend vs revenue" show-grid x-label="Spend" y-label="Revenue"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const sc = document.getElementById("sc");
  sc.series = [{ key: "revenue", label: "Revenue" }];
  sc.data = [
    { spend: 10, revenue: 42, deals: 8 },
    { spend: 22, revenue: 47, deals: 20 },
    { spend: 40, revenue: 92, deals: 33 },
  ];
</script>
```

### Pie and donut

`type="pie"` (or `"donut"`) draws the first series as slices, one per `category-key` value. `inner-radius` (a fraction of the radius) sets the hole; donut defaults to 0.6. The legend lists categories and each slice has a tooltip.

```html
<div style="width: 360px; height: 280px">
  <dj-chart id="pie" type="donut" category-key="region" label="Revenue share"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const pie = document.getElementById("pie");
  pie.series = [{ key: "value" }];
  pie.data = [
    { region: "West", value: 148 },
    { region: "East", value: 104 },
    { region: "Central", value: 81 },
  ];
</script>
```

### Donut with a center label

On a `donut`, `center-label` renders centered text in the hole (with an optional smaller `center-sub-label` below). It is sized from the hole radius, token-colored, exposed as `part="center-label"`, and appended to the chart's `aria-label` so assistive tech hears it. Ignored for non-donut types.

```html
<div style="width: 360px; height: 280px">
  <dj-chart id="dl" type="donut" category-key="region" label="Quota attainment" center-label="72%" center-sub-label="of goal"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const dl = document.getElementById("dl");
  dl.series = [{ key: "value" }];
  dl.data = [
    { region: "Attained", value: 72 },
    { region: "Remaining", value: 28 },
  ];
</script>
```

### Combo with a secondary axis

A series can override `type` to combine marks (a line over bars), and set `axis: "right"` to plot on a secondary y-axis with its own scale. `y-label-right` titles that axis. Useful when two measures share categories but not units (revenue and growth %).

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="cm" type="bar" category-key="month" label="Revenue and growth" show-grid y-label="USD (k)" y-label-right="Growth %"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const cm = document.getElementById("cm");
  cm.series = [
    { key: "revenue", label: "Revenue" },
    { key: "growth", label: "Growth %", type: "line", axis: "right" },
  ];
  cm.data = [
    { month: "Jan", revenue: 42, growth: 4 },
    { month: "Feb", revenue: 50, growth: 12 },
    { month: "Mar", revenue: 47, growth: 8 },
  ];
</script>
```

### Interaction: legend toggle and brush

- `legend-toggle` turns legend items into buttons that show and hide their series. The axes rescale to the visible series. Each toggle emits `dj-legend-toggle` (`{ key, hidden }`).
- `brush` adds an overview strip below a cartesian chart. Its two handles set the visible range of categories, by drag or by keyboard. Double-click the strip to reset it.

```html
<div style="width: 520px; height: 300px">
  <dj-chart id="iv" type="line" markers legend-toggle brush category-key="month" label="Revenue vs target" show-grid y-label="USD (k)"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const iv = document.getElementById("iv");
  iv.series = [{ key: "revenue", label: "Revenue" }, { key: "target", label: "Target" }];
  iv.data = [
    { month: "Jan", revenue: 42, target: 40 }, { month: "Feb", revenue: 50, target: 45 },
    { month: "Mar", revenue: 47, target: 48 }, { month: "Apr", revenue: 61, target: 52 },
    { month: "May", revenue: 58, target: 55 }, { month: "Jun", revenue: 70, target: 60 },
  ];
  iv.addEventListener("dj-legend-toggle", (e) => console.log(e.detail));
</script>
```

### Sparklines: a KPI table

`<dj-sparkline>` is a second, small element in this package: a tiny inline chart for a trend next to a number. It has no axes, grid, legend, tooltip, or brush.

- Set `data` (a plain array of numbers) and `type` (`line`, `area`, or `bar`).
- `marker` adds a dot on the last point. Size it with `--dj-sparkline-marker-size` (default `0.25em`), and style it further with `::part(marker)`.
- Size the sparkline with `--dj-sparkline-width` and `--dj-sparkline-height` (defaults `8em` and `1.5em`). Color it with `--dj-sparkline-color`, which falls back to `--dj-chart-1`.
- A sparkline is hidden from assistive technology (`aria-hidden`), because the cell next to it already states the value. Set `label` on a sparkline that stands alone to give it an accessible name.

```html
<table>
  <thead><tr><th>Metric</th><th>Trend</th><th>Value</th></tr></thead>
  <tbody>
    <tr><td>Revenue</td><td><dj-sparkline id="rev" type="area" marker></dj-sparkline></td><td>$74k</td></tr>
    <tr><td>Signups</td><td><dj-sparkline id="signups" type="bar"></dj-sparkline></td><td>1,204</td></tr>
    <tr><td>Churn</td><td><dj-sparkline id="churn" style="--dj-sparkline-color: var(--dj-color-danger-600, #dc2626)"></dj-sparkline></td><td>2.1%</td></tr>
  </tbody>
</table>
<script type="module">
  import "@dojo-ng/chart";
  document.getElementById("rev").data = [42, 50, 47, 61, 58, 70, 74];
  document.getElementById("signups").data = [180, 240, 90, 310, 260, 340, 300];
  document.getElementById("churn").data = [3.4, 3.1, 2.9, 2.6, 2.4, 2.2, 2.1];
</script>
```

### Streaming: appendData and push

`appendData(rows)` on `<dj-chart>` (cartesian types) and `push(value)` on `<dj-sparkline>` add new data without rebuilding `data` yourself.

- Several calls in the same animation frame become one update.
- Set `max-points` to drop old points from the front as new ones arrive, so the window slides.
- Appended data snaps into place with no enter animation.

```html
<div style="width: 480px; height: 220px">
  <dj-chart id="live" type="line" category-key="t" label="Live requests/sec" max-points="20" show-grid y-label="req/s"></dj-chart>
</div>
<dj-sparkline id="spark" max-points="20" label="Live requests/sec"></dj-sparkline>
<script type="module">
  import "@dojo-ng/chart";
  const live = document.getElementById("live");
  const spark = document.getElementById("spark");
  live.series = [{ key: "value", label: "req/s" }];
  live.data = [];
  let t = 0;
  const timer = setInterval(() => {
    const value = 40 + Math.round(Math.random() * 20);
    live.appendData([{ t: t++, value }]);
    spark.push(value);
  }, 1000);
  // clearInterval(timer) to stop.
</script>
```

### Canvas escape hatch for very large series

`renderer="canvas"` (the default is `svg`) draws the series marks on a `<canvas>` instead of as SVG elements. Try it when a series has thousands of points and drawing becomes slow. Start with `svg`, and switch only if you see a problem.

- Only `line`, `area`, and `scatter` use canvas. `bar`, `stacked`, pie, donut, `bubble`, and a combo with a bar series stay `svg`, with one console warning.
- Axes, grid, legend, tooltips, legend toggles, and the brush work the same with either renderer.
- With `forced-colors: active`, the chart uses `svg`, because a canvas cannot follow the system colors. This fallback logs no warning.
- Line and area charts gain the most. A scatter chart keeps one invisible hover target per point, so its element count does not go down.

Canvas replaces only the marks. A `category-key` chart still renders one axis label and one invisible hover band for each unique category, with either renderer. Tens of thousands of unique categories can make the browser tab stop responding, so keep the count in the low thousands. A numeric `x-key` chart (`scatter`) does not have this limit.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="cv" type="line" category-key="i" label="2,000-point line" renderer="canvas" show-grid></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const cv = document.getElementById("cv");
  cv.series = [{ key: "v", label: "Value" }];
  cv.data = Array.from({ length: 2000 }, (_, i) => ({ i, v: Math.sin(i / 200) * 50 + 50 }));
</script>
```

### Plugin seam: extending the plot with your own marks

`plugins` (default `[]`) lets your code add to a chart without changing the package. Build a plugin with `defineChartPlugin`, which `@dojo-ng/chart` also exports. A plugin can:

- Draw inside the plot (`renderUnder` and `renderOver`), with the same scales the built-in series use.
- Add a pane below the plot with its own value scale (`panes`).
- Widen the value range to fit what it draws (`domain`).
- Replace the tooltip content for a category.
- Add legend entries (`legendItems`) and columns in the accessible data table (`tableRows`), so its marks are as accessible as the built-in ones.

A chart with no built-in `series` at all is supported. [`@dojo-ng/chart-financial`](../chart-financial/README.md) draws candlesticks, volume, indicators, and a crosshair this way. Plugins draw SVG, so a chart with plugins ignores `renderer="canvas"` and logs one warning.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="pg" type="line" category-key="day" label="Reading with an alert threshold" show-grid y-label="Value"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  import { defineChartPlugin } from "@dojo-ng/chart";
  import { svg } from "lit";
  const thresholdPlugin = (value, label) => defineChartPlugin({
    name: "threshold",
    domain: () => [value, value],
    renderOver: (ctx) => svg`<line x1="0" y1="${ctx.scales.y(value)}" x2="${ctx.inner.width}" y2="${ctx.scales.y(value)}" stroke="var(--dj-color-danger-600, #dc2626)" stroke-dasharray="4 2"></line>`,
    legendItems: () => [{ label, color: "var(--dj-color-danger-600, #dc2626)" }],
  });
  const pg = document.getElementById("pg");
  pg.series = [{ key: "reading", label: "Reading" }];
  pg.plugins = [thresholdPlugin(80, "Alert threshold")];
  pg.data = [
    { day: "Mon", reading: 42 },
    { day: "Tue", reading: 65 },
    { day: "Wed", reading: 88 },
    { day: "Thu", reading: 71 },
  ];
</script>
```

### Missing values: gap, connect, or zero

A `null`, `undefined`, or non-numeric cell is a missing value, not a zero. `missing` sets how it is drawn. The default is `"gap"`, and each series can override it with `ChartSeries.missing`.

- `"gap"` breaks the line or area and leaves out the marker, bar, or point. The tooltip still works there and shows a dash with a localized "no value" label.
- `"connect"` draws the line or area straight across the hole. Bars, markers, and points are still left out, because there is no value to draw.
- `"zero"` draws the value as zero. Charts did this before `missing` existed, so set `missing="zero"` if your chart depends on that.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="mv" type="line" markers category-key="day" label="Sensor reading" show-grid y-label="Value"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const mv = document.getElementById("mv");
  mv.series = [{ key: "reading", label: "Reading" }];
  // day 3's sensor dropped out: null, not a real 0. The default missing="gap" breaks the
  // line there instead of drawing a false reading; missing="connect" would span it with a
  // straight segment; missing="zero" restores the older behavior of plotting it as 0.
  mv.data = [
    { day: "Mon", reading: 42 },
    { day: "Tue", reading: 45 },
    { day: "Wed", reading: null },
    { day: "Thu", reading: 48 },
    { day: "Fri", reading: 50 },
  ];
  // mv.missing = "connect";
  // mv.missing = "zero"; // the old behavior, if some consumer depended on it
</script>
```

### Point labels

`point-labels` draws a value label at each point, bar end, or slice. Each series can override it with `ChartSeries.pointLabels`.

- Line, area, scatter, and bubble: above the point. Grouped bars: past the end of the bar. Stacked bars: centered in the segment. Pie and donut: outside the slice.
- The text uses the same formatting as the value axis, so `numberFormat` and `formatY` apply. For other text, such as a name from another column, set `formatPoint(value, row, series)`. The accessible data table then shows the same text after the raw number.
- A missing value gets no label.
- Labels that would overlap an earlier label are skipped. The overlap check estimates text width from the number of characters. Above about 150 labels, no labels are drawn.
- Style the text with `--dj-chart-label-size`, `--dj-chart-label-color`, and `--dj-chart-label-halo`. The halo is an outline behind the text that keeps it readable over marks and grid lines.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="pl" type="bar" point-labels category-key="month" label="Revenue" show-grid y-label="USD (k)"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const pl = document.getElementById("pl");
  pl.series = [{ key: "revenue", label: "Revenue" }];
  pl.data = [
    { month: "Jan", revenue: 42 },
    { month: "Feb", revenue: 50 },
    { month: "Mar", revenue: 47 },
    { month: "Apr", revenue: 61 },
  ];
  // A name instead of the number, mirrored into the accessible table automatically:
  // pl.formatPoint = (value, row) => row.month + " revenue";
</script>
```

### Logarithmic value scale

`y-scale="log"` makes the value axis logarithmic. `y-scale-right` does the same for the secondary axis. It always applies to the value axis, so on horizontal bars it changes the x-axis.

- A log axis never includes zero. It runs from the smallest positive value to the largest value, rounded out to whole powers of 10.
- Zero and negative values have no position on a log axis, so they are always drawn as gaps, even with `missing="zero"`. The tooltip and the data table still show the real number.
- Tick labels show each power of 10 in the range. The 2 and 5 multiples are added when there is room, so a tall chart gets more ticks than a short one.
- `stacked` with a log axis is not allowed. The chart logs one warning and uses a linear axis.
- Bars are allowed. On a log axis, a bar's length shows a ratio to the bottom of the axis, not an amount.
- Not supported: log scales on `dj-sparkline` and the brush strip, and a log x-axis for scatter and bubble charts.

```html
<div style="width: 480px; height: 280px">
  <dj-chart id="lg" type="line" markers category-key="day" label="Sensor reading" show-grid y-label="Value" y-scale="log"></dj-chart>
</div>
<script type="module">
  import "@dojo-ng/chart";
  const lg = document.getElementById("lg");
  lg.series = [{ key: "reading", label: "Reading" }];
  // day 3 read exactly 0 — not a missing value, but a real reading with no position on a log
  // axis, so it draws as a gap here too (distinct from a missing cell in the accessible table).
  lg.data = [
    { day: "Mon", reading: 4 },
    { day: "Tue", reading: 40 },
    { day: "Wed", reading: 0 },
    { day: "Thu", reading: 400 },
    { day: "Fri", reading: 4000 },
  ];
</script>
```

### GPU rendering with a shared host

Switch between the standalone and shared hosts without replacing the charts. Install @dojo-ng/gpu-host alongside @dojo-ng/chart.

```html
<label><input type="checkbox" id="shared"> Share GPU resources</label>
<div id="dashboard"></div>
<script type="module">
  import "@dojo-ng/chart";
  import { installGpuHost } from "@dojo-ng/gpu-host";

  const root = document.querySelector("#dashboard");
  const toggle = document.querySelector("#shared");
  let provider;
  toggle.addEventListener("change", () => {
    provider?.uninstall();
    provider = toggle.checked ? installGpuHost({ root }) : undefined;
  });
  for (const type of ["scatter", "line"]) {
    const chart = document.createElement("dj-chart");
    chart.type = type;
    chart.renderer = "gpu";
    chart.label = "Signal " + type;
    chart.categoryKey = chart.xKey = "time";
    chart.series = [{ key: "signal", label: "Signal" }];
    chart.data = Array.from({ length: 500 }, (_, time) => ({
      time, signal: Math.sin(time / 20) + Math.cos(time / 9)
    }));
    const fallback = document.createElement("p");
    fallback.slot = "fallback";
    fallback.textContent = "GPU unavailable. The data table is still available.";
    chart.append(fallback);
    root.append(chart);
  }
</script>
```

## Theming

Styled with Dojo NG `--dj-*` design tokens and exposes `::part()` hooks for targeted overrides.

## Localization

Follows the project's WCAG 2.2 AA and localization conventions.

## More

Live, interactive examples are at [play.dojo-ng.com](https://play.dojo-ng.com). For the full API reference, theming, accessibility, and localization guides, see the [Dojo NG documentation](../../README.md).
