import { IncomingMessage, ServerResponse } from "node:http";
import { ErroHttp } from "./erroHttp";
import {
  criarAcomodacao,
  criarHospedagem,
  criarHospede,
  editarAcomodacao,
  editarHospede,
  excluirAcomodacao,
  excluirHospedagem,
  excluirHospede,
  obterDados,
} from "./servicos/atlantisService";
import { AcomodacaoEntrada, HospedagemEntrada, HospedeEntrada } from "./tipos";

function responderJson(resposta: ServerResponse, status: number, dados: unknown) {
  resposta.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  });
  resposta.end(JSON.stringify(dados));
}

async function lerJson<T>(requisicao: IncomingMessage) {
  const partes: Buffer[] = [];

  for await (const parte of requisicao) {
    partes.push(Buffer.isBuffer(parte) ? parte : Buffer.from(parte));
  }

  const conteudo = Buffer.concat(partes).toString("utf8");
  return (conteudo ? JSON.parse(conteudo) : {}) as T;
}

function obterId(caminho: string, recurso: string) {
  const resultado = caminho.match(new RegExp(`^/api/${recurso}/(\\d+)$`));
  return resultado ? Number(resultado[1]) : null;
}

export async function atenderApi(requisicao: IncomingMessage, resposta: ServerResponse) {
  if (requisicao.method === "OPTIONS") {
    responderJson(resposta, 204, null);
    return;
  }

  const caminho = new URL(requisicao.url ?? "/", "http://localhost").pathname;

  try {
    if (requisicao.method === "GET" && caminho === "/api/dados") {
      responderJson(resposta, 200, await obterDados());
      return;
    }

    if (requisicao.method === "POST" && caminho === "/api/hospedes") {
      await criarHospede(await lerJson<HospedeEntrada>(requisicao));
      responderJson(resposta, 201, { mensagem: "Hóspede cadastrado com sucesso." });
      return;
    }

    const hospedeId = obterId(caminho, "hospedes");

    if (requisicao.method === "PUT" && hospedeId) {
      await editarHospede(hospedeId, await lerJson<HospedeEntrada>(requisicao));
      responderJson(resposta, 200, { mensagem: "Hóspede atualizado com sucesso." });
      return;
    }

    if (requisicao.method === "DELETE" && hospedeId) {
      await excluirHospede(hospedeId);
      responderJson(resposta, 200, { mensagem: "Hóspede excluído com sucesso." });
      return;
    }

    if (requisicao.method === "POST" && caminho === "/api/acomodacoes") {
      await criarAcomodacao(await lerJson<AcomodacaoEntrada>(requisicao));
      responderJson(resposta, 201, { mensagem: "Acomodação cadastrada com sucesso." });
      return;
    }

    const acomodacaoId = obterId(caminho, "acomodacoes");

    if (requisicao.method === "PUT" && acomodacaoId) {
      await editarAcomodacao(acomodacaoId, await lerJson<AcomodacaoEntrada>(requisicao));
      responderJson(resposta, 200, { mensagem: "Acomodação atualizada com sucesso." });
      return;
    }

    if (requisicao.method === "DELETE" && acomodacaoId) {
      await excluirAcomodacao(acomodacaoId);
      responderJson(resposta, 200, { mensagem: "Acomodação excluída com sucesso." });
      return;
    }

    if (requisicao.method === "POST" && caminho === "/api/hospedagens") {
      await criarHospedagem(await lerJson<HospedagemEntrada>(requisicao));
      responderJson(resposta, 201, { mensagem: "Hospedagem cadastrada com sucesso." });
      return;
    }

    const hospedagemId = obterId(caminho, "hospedagens");

    if (requisicao.method === "DELETE" && hospedagemId) {
      await excluirHospedagem(hospedagemId);
      responderJson(resposta, 200, { mensagem: "Hospedagem encerrada com sucesso." });
      return;
    }

    responderJson(resposta, 404, { mensagem: "Rota não encontrada." });
  } catch (erro) {
    if (erro instanceof ErroHttp) {
      responderJson(resposta, erro.status, { mensagem: erro.message });
      return;
    }

    if (erro instanceof SyntaxError) {
      responderJson(resposta, 400, { mensagem: "JSON inválido." });
      return;
    }

    console.error(erro);
    responderJson(resposta, 500, { mensagem: "Erro interno do servidor." });
  }
}
