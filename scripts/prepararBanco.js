const { closeSync, existsSync, mkdirSync, openSync, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");

const pasta = resolve(process.cwd(), "prisma");
const banco = resolve(pasta, "dev.db");
const ambiente = resolve(process.cwd(), ".env");

mkdirSync(pasta, { recursive: true });

if (!existsSync(ambiente)) {
  writeFileSync(ambiente, 'DATABASE_URL="file:./dev.db"\n', "utf8");
}

if (!existsSync(banco)) {
  closeSync(openSync(banco, "w"));
}
