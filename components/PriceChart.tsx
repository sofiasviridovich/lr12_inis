import createPlotlyComponent from "react-plotly.js/factory";
import Plotly from "plotly.js-cartesian-dist-min";
import type { AnalyticsSummary } from "@/lib/analytics";

const Plot = createPlotlyComponent(Plotly);

const LINE_COLORS = ["#c4b5fd", "#67e8f9", "#fcd34d", "#86efac", "#f9a8d4", "#fdba74"];

type PriceChartProps = {
  summary: AnalyticsSummary;
};

export default function PriceChart({ summary }: PriceChartProps) {
  const data = summary.series.map((series, index) => ({
    type: "scatter",
    mode: "lines+markers",
    name: series.category,
    x: series.periods,
    y: series.averagePrices,
    customdata: series.productCounts,
    line: { color: LINE_COLORS[index % LINE_COLORS.length], width: 3 },
    marker: { size: 9, color: LINE_COLORS[index % LINE_COLORS.length] },
    hovertemplate:
      "<b>%{fullData.name}</b><br>%{x}<br>Средняя цена: %{y:.2f}$<br>Товаров в расчёте: %{customdata}<extra></extra>",
  }));

  const layout = {
    title: { text: summary.title, font: { size: 18 } },
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "#1a1a1a",
    font: { color: "#ffffff", family: "Sofia Sans, sans-serif", size: 13 },
    hovermode: "x unified",
    hoverlabel: {
      bgcolor: "#111111",
      bordercolor: "#c4b5fd",
      font: { color: "#ffffff", size: 13 },
    },
    legend: {
      orientation: "h",
      yanchor: "top",
      y: -0.35,
      x: 0,
      font: { color: "#ffffff" },
    },
    margin: { t: 56, r: 16, b: 24, l: 16 },
    xaxis: {
      title: { text: summary.xAxis, standoff: 8 },
      type: "category",
      automargin: true,
      tickangle: -35,
      gridcolor: "#333333",
      linecolor: "#6b7280",
      tickfont: { color: "#ffffff" },
    },
    yaxis: {
      title: { text: summary.yAxis, standoff: 8 },
      automargin: true,
      gridcolor: "#333333",
      linecolor: "#6b7280",
      tickformat: ".2f",
      tickfont: { color: "#ffffff" },
      zeroline: false,
    },
  };

  return (
    <div className="analytics-chart">
      <Plot
        data={data}
        layout={layout}
        config={{
          displaylogo: false,
          responsive: true,
          modeBarButtonsToRemove: ["select2d", "lasso2d"],
        }}
        useResizeHandler
        style={{ width: "100%", height: "480px" }}
      />
    </div>
  );
}
