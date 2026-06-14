import { createServer } from "node:http";
import { servirArquivoEstatico } from "./arquivosEstaticos";
import { prisma } from "./prisma";
import { atenderApi } from "./routes";

const porta = Number(process.env.PORT) || 3001;

const servidor = createServer(async (requisicao, resposta) => {
  const caminho = new URL(requisicao.url ?? "/", "http://localhost").pathname;

  if (caminho.startsWith("/api/")) {
    await atenderApi(requisicao, resposta);
    return;
  }

  servirArquivoEstatico(caminho, resposta);
});

async function encerrar() {
  await prisma.$disconnect();
  servidor.close();
}

process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);

servidor.listen(porta, () => {
  console.log(`Atlantis disponível em http://localhost:${porta}`);
});
