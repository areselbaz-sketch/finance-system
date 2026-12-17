// שרת סטטי קטן לבנייה של המסכים (out/renderer), לבדיקות בדפדפן.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("out/renderer");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const port = Number(process.env.UI_PORT || 8811);
http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    const file = path.join(root, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname));
    if (!file.startsWith(root) || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`ui server on ${port}`));
