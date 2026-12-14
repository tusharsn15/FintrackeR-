import { useCallback, useEffect, useState } from "react";

export function DailyQuote() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadQuote = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://dummyjson.com/quotes/random");
      if (!res.ok) throw new Error("Failed to load quote (HTTP " + res.status + ").");
      const data = await res.json();
      setQuote(data && data.quote ? data : null);
    } catch (err) {
      setError(err.message || "Could not load daily quote.");
      setQuote(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuote();
  }, [loadQuote]);

  return (
    <div className="card">
      <div className="head" style={{ marginBottom: 8 }}>
        <h2>Daily quote</h2>
        <button type="button" className="btn ghost small" onClick={loadQuote} disabled={loading}>
          {loading ? "Loading..." : "New quote"}
        </button>
      </div>
      {loading && <p className="note" role="status">Loading quote...</p>}
      {!loading && error && (
        <div className="row2" role="alert">
          <span className="neg">{error}</span>
          <button type="button" className="btn small" onClick={loadQuote}>Retry</button>
        </div>
      )}
      {!loading && !error && !quote && <p className="empty">No quote available right now.</p>}
      {!loading && !error && quote && (
        <>
          <p style={{ margin: "0 0 6px" }}>&ldquo;{quote.quote}&rdquo;</p>
          <p className="note" style={{ margin: 0 }}>— {quote.author || "Unknown"}</p>
        </>
      )}
    </div>
  );
}
