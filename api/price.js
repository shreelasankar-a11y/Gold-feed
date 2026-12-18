// Vercel serverless function. The API key lives in an environment variable, never in the page.
const SYMBOLS = { XAUUSD: "XAU/USD" };

export default async function handler(req, res) {
  const key = process.env.TWELVEDATA_API_KEY;
  if (!key) return res.status(500).json({ error: "TWELVEDATA_API_KEY is not set in Vercel." });

  const sym = SYMBOLS[req.query.symbol || "XAUUSD"];
  if (!sym) return res.status(400).json({ error: "Unsupported symbol." });

  try {
    const r = await fetch(
      "https://api.twelvedata.com/quote?symbol=" + encodeURIComponent(sym) + "&apikey=" + key
    );
    const d = await r.json();
    if (d.status === "error" || d.code) {
      return res.status(502).json({ error: d.message || "The data provider returned an error." });
    }
    // Cache for 2 minutes so the free plan's 800 requests a day are not used up.
    res.setHeader("Cache-Control", "s-maxage=120, stale-while-revalidate=60");
    return res.status(200).json({
      provider: "Twelve Data",
      symbol: sym,
      price: d.close,
      change: d.change,
      percent_change: d.percent_change,
      high: d.high,
      low: d.low,
      previous_close: d.previous_close,
      is_market_open: d.is_market_open,
      datetime: d.datetime,
      timestamp: d.timestamp,
      last_quote_at:d.last_quote_at,
    });
  } catch (e) {
    return res.status(502).json({ error: "Could not reach the data provider." });
  }
}
