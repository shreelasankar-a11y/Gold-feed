const OK = ["5min", "15min", "1h", "4h", "1day"];

export default async function handler(req, res) {
  const key = process.env.TWELVEDATA_API_KEY;
  if (!key) return res.status(500).json({ error: "TWELVEDATA_API_KEY is not set in Vercel." });
  const iv = req.query.interval || "1h";
  if (!OK.includes(iv)) return res.status(400).json({ error: "Unsupported timeframe." });
  try {
    const r = await fetch(
      "https://api.twelvedata.com/time_series?symbol=XAU%2FUSD&interval=" + iv +
      "&outputsize=80&timezone=UTC&apikey=" + key
    );
    const d = await r.json();
    if (d.status === "error" || !d.values) {
      return res.status(502).json({ error: d.message || "No candle data returned." });
    }
    res.setHeader("Cache-Control", "s-maxage=120, stale-while-revalidate=60");
    return res.status(200).json({
      provider: "Twelve Data",
      symbol: "XAU/USD",
      interval: iv,
      candles: d.values
        .map((v) => ({ t: v.datetime, o: +v.open, h: +v.high, l: +v.low, c: +v.close }))
        .reverse(),
    });
  } catch (e) {
    return res.status(502).json({ error: "Could not reach the data provider." });
  }
                                                     }
