import { FormEvent, useEffect, useId, useState } from "react";

type Review = {
  id: string;
  productId: number;
  author: string;
  text: string;
  createdAt: string;
};

type ProductReviewsProps = {
  productId: number;
};

const TEXT_MAX = 1000;
const AUTHOR_MAX = 80;

function formatStamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("ru-RU");
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const textId = useId();
  const authorId = useId();
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch(`/api/reviews?productId=${productId}`)
      .then(async (response) => {
        const payload = (await response.json()) as { reviews?: Review[]; message?: string };
        if (!response.ok) {
          throw new Error(payload.message || "Не удалось загрузить отзывы");
        }
        return payload.reviews ?? [];
      })
      .then((items) => {
        if (active) setReviews(items);
      })
      .catch(() => {
        if (active) setError("Не удалось загрузить отзывы");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          author: author.trim(),
          text: text.trim(),
        }),
      });
      const payload = (await response.json()) as { review?: Review; message?: string };

      if (!response.ok || !payload.review) {
        setError(payload.message || "Не удалось сохранить отзыв");
        return;
      }

      setReviews((current) => [payload.review as Review, ...current]);
      setText("");
    } catch {
      setError("Не удалось сохранить отзыв");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="review-section" aria-labelledby="product-reviews-title">
      <h2 id="product-reviews-title" className="h4 fw-bold mb-3">
        Отзывы о товаре
      </h2>

      <form className="review-form mb-4" onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label" htmlFor={authorId}>
            Имя
          </label>
          <input
            id={authorId}
            className="form-control"
            type="text"
            name="author"
            value={author}
            maxLength={AUTHOR_MAX}
            autoComplete="nickname"
            onChange={(event) => setAuthor(event.target.value)}
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor={textId}>
            Отзыв о товаре
          </label>
          <textarea
            id={textId}
            className="form-control"
            name="text"
            value={text}
            maxLength={TEXT_MAX}
            rows={4}
            required
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        {error ? (
          <p className="text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Сохранение…" : "Опубликовать отзыв"}
        </button>
      </form>

      {loading ? <p>Загрузка отзывов…</p> : null}

      {!loading && reviews.length === 0 ? <p>Пока нет отзывов.</p> : null}

      {reviews.length > 0 ? (
        <ul className="review-list list-unstyled d-grid gap-3">
          {reviews.map((review) => {
            const stamp = formatStamp(review.createdAt);
            return (
              <li key={review.id}>
                <article className="review-card">
                  <h3 className="h6 mb-1">{review.author}</h3>
                  {/* Текст отзыва выводится узлом React, как textContent: теги не исполняются. */}
                  <p className="review-card__text mb-2" data-testid="review-text">
                    {review.text}
                  </p>
                  {stamp ? (
                    <time className="text-body-secondary small" dateTime={review.createdAt}>
                      {stamp}
                    </time>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
