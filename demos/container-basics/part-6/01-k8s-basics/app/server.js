const http = require("http");
const os = require("os");

const PORT = Number(process.env.PORT || 8080);
const VERSION = process.env.APP_VERSION || "v1";
const NODE_NAME = process.env.NODE_NAME || "unknown-node";
const BROKEN_READY = process.env.BROKEN_READY === "true";

let isHealthy = true;

function burnCpu(durationMs) {
  const end = Date.now() + durationMs;
  let x = 0;
  while (Date.now() < end) {
    x += Math.sqrt(Math.random());
  }
  return x;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/healthz") {
    if (!isHealthy) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("unhealthy\n");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok\n");
    return;
  }

  if (url.pathname === "/readyz") {
    if (BROKEN_READY || !isHealthy) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("not ready\n");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ready\n");
    return;
  }

  if (url.pathname === "/hang") {
    isHealthy = false;
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Pod ${os.hostname()} marked unhealthy (Liveness Probe will restart it)\n`);
    return;
  }

  if (url.pathname === "/heavy") {
    burnCpu(250);
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`heavy done | version=${VERSION} pod=${os.hostname()} node=${NODE_NAME}\n`);
    return;
  }

  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(`version=${VERSION} pod=${os.hostname()} node=${NODE_NAME}\n`);
});

server.listen(PORT, () => {
  console.log(`demo-app ${VERSION} listening on :${PORT} (pod=${os.hostname()}, node=${NODE_NAME})`);
});
