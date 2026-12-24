const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const distDir = path.join(root, "frontend", "dist");
const publicDir = path.join(root, "public");

function copyMissing(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === "README.md") continue;
      copyMissing(path.join(src, entry), path.join(dest, entry));
    }
    return;
  }
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

const built = spawnSync("npm", ["run", "build", "--prefix", "frontend"], {
  cwd: root,
  stdio: "inherit",
});
if (built.error || built.status !== 0) {
  console.error("Frontend Vite build failed.");
  process.exit(built.status || 1);
}

// Merge root public/ static assets (favicon, widget scripts, QR codes, covers)
// into frontend/dist so Vercel static hosting serves the exact same assets as Express.
copyMissing(publicDir, distDir);
console.log("Vercel frontend bundle ready in frontend/dist (merged public/ assets).");
