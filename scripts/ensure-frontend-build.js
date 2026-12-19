const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const frontendDir = path.join(root, "frontend");
const viteConfig = path.join(frontendDir, "vite.config.js");
const distIndex = path.join(frontendDir, "dist", "index.html");
const vitePackage = path.join(frontendDir, "node_modules", "vite", "package.json");

function run(args, env = process.env) {
  const result = spawnSync("npm", args, {
    cwd: root,
    stdio: "inherit",
    env,
  });
  if (result.error) {
    console.error(result.error.message);
    return false;
  }
  return result.status === 0;
}

function frontendInstallEnv() {
  const env = { ...process.env, NODE_ENV: "development" };
  for (const key of [
    "npm_config_production",
    "NPM_CONFIG_PRODUCTION",
    "npm_config_omit",
    "NPM_CONFIG_OMIT",
  ]) {
    delete env[key];
  }
  return env;
}

function ensureFrontendBuild(options = {}) {
  const force = Boolean(options.force);
  if (!fs.existsSync(viteConfig)) {
    console.log("Skip frontend build: frontend/vite.config.js is not in this tree yet.");
    return true;
  }
  if (!force && fs.existsSync(distIndex)) {
    return true;
  }

  console.log("Building Vue frontend into frontend/dist ...");
  // A cached node_modules can contain Vite but lack newly added font packages.
  const manifest = require(path.join(frontendDir, "package.json"));
  const packages = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
  const missing = packages.some(name =>
    !fs.existsSync(path.join(frontendDir, "node_modules", name, "package.json"))
  );
  if (force || missing) {
    // NODE_ENV=production makes npm omit devDependencies. Vite lives there,
    // so this install must opt back into dev packages.
    const installed = run(
      ["install", "--prefix", "frontend", "--include=dev", "--no-audit", "--no-fund"],
      frontendInstallEnv()
    );
    if (!installed || !fs.existsSync(vitePackage)) {
      console.error("Failed to install frontend dependencies, including Vite.");
      return false;
    }
  }

  const built = run(["run", "build", "--prefix", "frontend"]);
  if (!built || !fs.existsSync(distIndex)) {
    console.error("Vite build did not produce frontend/dist/index.html.");
    return false;
  }
  console.log("Frontend build ready: frontend/dist/index.html");
  return true;
}

if (require.main === module) {
  const ok = ensureFrontendBuild({ force: process.argv.includes("--force") });
  process.exit(ok ? 0 : 1);
}

module.exports = { ensureFrontendBuild };
