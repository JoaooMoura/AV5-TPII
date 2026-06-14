const { spawn } = require("node:child_process");

function executar(script) {
  if (process.env.npm_execpath) {
    return spawn(process.execPath, [process.env.npm_execpath, "run", script], {
      stdio: "inherit",
    });
  }

  return spawn("npm", ["run", script], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
}

const processos = [executar("dev:server"), executar("dev:client")];

function encerrar() {
  processos.forEach((processo) => processo.kill());
}

process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);

processos.forEach((processo) => {
  processo.on("exit", (codigo) => {
    if (codigo && codigo !== 0) {
      encerrar();
      process.exit(codigo);
    }
  });
});
