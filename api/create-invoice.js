export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const P = { gems_10: [10, 15], gems_50: [50, 60], gems_150: [150, 150] };
  const [gems, stars] = P[req.body?.packageId] || [];
  if (!gems) return res.status(400).json({ error: "Invalid package" });
  const r = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/createInvoiceLink`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: `+${gems} Elmas`,
      description: "Ali Babanın Çiftliği",
      payload: JSON.stringify({ gems, userId: req.body?.userId }),
      provider_token: "",
      currency: "XTR",
      prices: [{ label: "Elmas", amount: stars }]
    })
  });
  const d = await r.json();
  return res.status(d.ok ? 200 : 400).json({ invoiceUrl: d.result, error: d.description });
}
