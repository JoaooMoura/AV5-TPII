import { existsSync, readFileSync, statSync } from "node:fs";
import { ServerResponse } from "node:http";
import { extname, resolve, sep } from "node:path";

const tipos: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

export function servirArquivoEstatico(caminho: string, resposta: ServerResponse) {
  const pastaBuild = resolve(process.cwd(), "build");
  const caminhoSolicitado = resolve(pastaBuild, `.${decodeURIComponent(caminho)}`);
  const arquivoSolicitado =
    caminhoSolicitado.startsWith(`${pastaBuild}${sep}`) &&
    existsSync(caminhoSolicitado) &&
    statSync(caminhoSolicitado).isFile()
      ? caminhoSolicitado
      : resolve(pastaBuild, "index.html");

  if (!existsSync(arquivoSolicitado)) {
    resposta.writeHead(404, {
      "Content-Type": "application/json; charset=utf-8",
    });
    resposta.end(JSON.stringify({ mensagem: "Execute npm run build para gerar a interface." }));
    return;
  }

  resposta.writeHead(200, {
    "Content-Type": tipos[extname(arquivoSolicitado)] ?? "application/octet-stream",
  });
  resposta.end(readFileSync(arquivoSolicitado));
}
