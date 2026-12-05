const http = require("http");
const os = require("os");

const PORT = Number(process.env.PORT || 8080);
const PRODUCT_URL = process.env.PRODUCT_URL || "http://product-service/products";
const RECOMMEND_URL = process.env.RECOMMEND_URL || "http://recommend-service/recommendations";

async function fetchJsonWithTimeout(url, timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok\n");
    return;
  }

  if (url.pathname === "/shop" || url.pathname === "/") {
    const heavyQuery = url.searchParams.get("heavy") === "1" ? "?heavy=1" : "";

    const [productResult, recommendResult] = await Promise.allSettled([
      fetchJsonWithTimeout(PRODUCT_URL, 1500),
      fetchJsonWithTimeout(`${RECOMMEND_URL}${heavyQuery}`, 1500),
    ]);

    if (productResult.status === "rejected") {
      res.writeHead(503, { "Content-Type": "application/json; charset=utf-8" });
      res.end(
        JSON.stringify(
          {
            error: "product-service unavailable",
            detail: String(productResult.reason),
          },
          null,
          2
        ) + "\n"
      );
      return;
    }

    const recommendations =
      recommendResult.status === "fulfilled"
        ? { status: "ok", ...recommendResult.value }
        : {
            status: "fallback",
            message: "おすすめは現在取得できません（商品閲覧は継続可能です）",
            items: [],
          };

    const body = {
      gateway_pod: os.hostname(),
      products: productResult.value,
      recommendations,
    };

    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body, null, 2) + "\n");
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found\n");
});

server.listen(PORT, () => {
  console.log(`gateway listening on :${PORT} (pod=${os.hostname()})`);
});
