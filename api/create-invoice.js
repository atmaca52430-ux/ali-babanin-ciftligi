export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
  if (!botToken) {
    return res.status(500).json({ error: "Missing TELEGRAM_BOT_TOKEN" });
  }

  const packages = {
    starter_10: {
      title: "Çiftlik Destek Paketi",
      description: "+250 Çiftlik Jetonu anında eklenir",
      stars: 10,
      jeton: 250
    },
    harvest_25: {
      title: "Büyük Hasat Paketi",
      description: "+700 Çiftlik Jetonu anında eklenir",
      stars: 25,
      jeton: 700
    }
  };

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const pkgKey = body.package || body.pkg || body.packageId;
    const selected = pkgKey && packages[pkgKey]
      ? packages[pkgKey]
      : {
          title: body.title || "Çiftlik Destek Paketi",
          description: body.description || "+250 Çiftlik Jetonu anında eklenir",
          stars: Number(body.amount || body.stars || 10),
          jeton: Number(body.jeton || 250)
        };

    const payloadObj = {
      package: pkgKey || "custom_stars",
      stars: selected.stars,
      jeton: selected.jeton,
      userId: body.userId || null
    };

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/createInvoiceLink`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: selected.title,
        description: selected.description,
        payload: JSON.stringify(payloadObj),
        currency: "XTR",
        prices: [{ label: selected.title, amount: selected.stars }]
      })
    });

    const tgData = await tgRes.json();
    if (!tgData.ok || !tgData.result) {
      return res.status(400).json({ error: tgData.description || "Telegram invoice failed", details: tgData });
    }

    return res.status(200).json({
      invoiceLink: tgData.result,
      url: tgData.result,
      package: pkgKey || "custom_stars",
      stars: selected.stars,
      jeton: selected.jeton
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
      }
