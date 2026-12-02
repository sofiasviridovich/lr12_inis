import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Layout from "@/components/Layout";
import { requestJson } from "@/lib/http";
import type { AnalyticsSummary } from "@/lib/analytics";

const PriceChart = dynamic(() => import("@/components/PriceChart"), {
  ssr: false,
  loading: () => <p role="status">Загрузка графика…</p>,
});

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    requestJson<AnalyticsSummary>("/api/analytics/summary")
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch(() => {
        if (active) setError("Не удалось загрузить аналитику. Запустите сервер и обновите страницу.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <Layout
      title="Аналитика цен — DigitalStore"
      description="Динамика средней цены товаров по категориям."
    >
      <div className="container py-4 py-md-5">
        <h1 className="h3 fw-bold mb-2">Аналитика цен</h1>
        <p className="text-body-secondary mb-4">
          Линейный график показывает, как менялась средняя цена товаров в каждой категории, в долларах.
          Наведите курсор на точку, чтобы увидеть месяц, среднюю цену и число товаров в расчёте.
        </p>

        {error && (
          <p className="render-note" role="alert">
            {error}
          </p>
        )}

        {!error && !summary && <p role="status">Собираем данные из MongoDB…</p>}

        {summary && (
          <>
            <section className="analytics-panel" aria-label={summary.title}>
              <PriceChart summary={summary} />
            </section>

            <section className="mt-4" aria-labelledby="analytics-table-title">
              <h2 id="analytics-table-title" className="h5 mb-3">
                Средняя цена по месяцам, $
              </h2>
              <div className="table-responsive">
                <table className="table table-dark table-bordered align-middle mb-0">
                  <caption className="caption-top text-body-secondary">
                    {summary.description}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Категория</th>
                      {summary.periods.map((period) => (
                        <th key={period} scope="col">
                          {period}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {summary.series.map((series) => (
                      <tr key={series.category}>
                        <th scope="row">{series.category}</th>
                        {series.averagePrices.map((price, index) => (
                          <td key={series.periods[index]}>
                            {price === null ? "—" : `${price.toFixed(2)}$`}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
