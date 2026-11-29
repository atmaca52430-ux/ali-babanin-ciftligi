export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
  const adminChatId = process.env.ADMIN_CHAT_ID;

  if (!botToken || !adminChatId) {
    return res.status(500).json({
      ok: false,
      error: "Bot token veya ADMIN_CHAT_ID ayarlanmamış"
    });
  }

  try {
    const { method, address, amount, user } = req.body || {};

    if (!address || !amount) {
      return res.status(400).json({ ok: false, error: "Adres ve tutar zorunlu" });
    }

    const userLabel = user
      ? `${user.first_name || ""} ${user.last_name || ""}`.trim() +
        (user.username ? ` (@${user.username})` : ` [ID: ${user.id}]`)
      : "Bilinmeyen Kullanıcı";

    const text = [
      "💸 *Yeni Çekim Talebi — Ali Babanın Çiftliği*",
      `• *Yöntem:* ${method || "TON Cüzdan"}`,
      `• *Kullanıcı:* ${userLabel}`,
      `• *Hesap / Cüzdan:* \`${address}\``,
      `• *Miktar:* *${amount}*`
    ].join("\n");

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: adminChatId,
        text,
        parse_mode: "Markdown"
      })
    });

    const tgData = await tgRes.json();

    if (!tgData.ok) {
      return res.status(502).json({ ok: false, error: tgData.description || "Telegram hatası" });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
           }
