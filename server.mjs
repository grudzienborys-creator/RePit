import http from "node:http";

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.PISP_API_KEY;
const API_URL = process.env.PISP_API_URL;

http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === "POST" && req.url === "/api/batch-pay") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const { batch } = JSON.parse(body || "{}");

    const results = [];
    for (const item of batch || []) {
      const r = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          amount: item.amount,
          currency: "PLN",
          creditorIban: item.iban,
          creditorName: item.name,
          remittanceInformation: item.title,
        }),
      });
      results.push(await r.json());
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ results }));
    return;
  }

  res.writeHead(404).end();
}).listen(PORT);
