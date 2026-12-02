export type AnalyticsSeries = {
  category: string;
  periods: string[];
  averagePrices: Array<number | null>;
  productCounts: number[];
};

export type AnalyticsSummary = {
  title: string;
  description: string;
  xAxis: string;
  yAxis: string;
  currency: string;
  periods: string[];
  series: AnalyticsSeries[];
};
