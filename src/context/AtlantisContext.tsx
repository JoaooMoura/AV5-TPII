import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  Acomodacao,
  FormularioAcomodacao,
  FormularioHospede,
  Hospedagem,
  Hospede,
} from "../types/hospede";

interface AtlantisContextValue {
  hospedes: Hospede[];
  titulares: Hospede[];
  acomodacoes: Acomodacao[];
  hospedagens: Hospedagem[];
  criarHospede: (dados: FormularioHospede) => Promise<void>;
  editarHospede: (id: number, dados: FormularioHospede) => Promise<void>;
  excluirHospede: (id: number) => Promise<string | null>;
  obterTitular: (hospede: Hospede) => Hospede | undefined;
  listarDependentes: (titularId: number) => Hospede[];
  criarAcomodacao: (dados: FormularioAcomodacao) => Promise<void>;
  editarAcomodacao: (id: number, dados: FormularioAcomodacao) => Promise<void>;
  excluirAcomodacao: (id: number) => Promise<string | null>;
  criarHospedagem: (hospedeIds: number[], acomodacaoId: number) => Promise<void>;
  excluirHospedagem: (id: number) => Promise<void>;
  hospedesOcupados: number[];
  acomodacoesOcupadas: number[];
}

interface DadosAtlantis {
  hospedes: Hospede[];
  acomodacoes: Acomodacao[];
  hospedagens: Hospedagem[];
}

interface RespostaApi {
  mensagem?: string;
}

const AtlantisContext = createContext<AtlantisContextValue | null>(null);
const apiUrl = process.env.NODE_ENV === "development" ? "http://localhost:3001" : "";

async function requisicao<T>(caminho: string, opcoes?: RequestInit) {
  const resposta = await fetch(`${apiUrl}${caminho}`, {
    ...opcoes,
    headers: {
      "Content-Type": "application/json",
    },
  });
  const dados = await resposta.json() as T & RespostaApi;

  if (!resposta.ok) {
    throw new Error(dados.mensagem || "Não foi possível concluir a operação.");
  }

  return dados;
}

function mensagemErro(erro: unknown) {
  return erro instanceof Error ? erro.message : "Não foi possível concluir a operação.";
}

export function AtlantisProvider({ children }: { children: ReactNode }) {
  const [hospedes, setHospedes] = useState<Hospede[]>([]);
  const [acomodacoes, setAcomodacoes] = useState<Acomodacao[]>([]);
  const [hospedagens, setHospedagens] = useState<Hospedagem[]>([]);

  const carregarDados = useCallback(async () => {
    const dados = await requisicao<DadosAtlantis>("/api/dados");
    setHospedes(dados.hospedes);
    setAcomodacoes(dados.acomodacoes);
    setHospedagens(dados.hospedagens);
  }, []);

  useEffect(() => {
    carregarDados().catch((erro) => alert(mensagemErro(erro)));
  }, [carregarDados]);

  const titulares = useMemo(() => hospedes.filter((hospede) => !hospede.titularId), [hospedes]);

  const hospedesOcupados = useMemo(
    () => hospedagens.flatMap((hospedagem) => hospedagem.hospedeIds),
    [hospedagens]
  );

  const acomodacoesOcupadas = useMemo(
    () => hospedagens.map((hospedagem) => hospedagem.acomodacaoId),
    [hospedagens]
  );

  function obterTitular(hospede: Hospede) {
    return hospedes.find((item) => item.id === hospede.titularId);
  }

  function listarDependentes(titularId: number) {
    return hospedes.filter((hospede) => hospede.titularId === titularId);
  }

  async function executarComAlerta(caminho: string, opcoes: RequestInit) {
    try {
      await requisicao<RespostaApi>(caminho, opcoes);
      await carregarDados();
    } catch (erro) {
      alert(mensagemErro(erro));
    }
  }

  async function executarExclusao(caminho: string) {
    try {
      await requisicao<RespostaApi>(caminho, { method: "DELETE" });
      await carregarDados();
      return null;
    } catch (erro) {
      return mensagemErro(erro);
    }
  }

  async function criarHospede(dados: FormularioHospede) {
    await executarComAlerta("/api/hospedes", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  }

  async function editarHospede(id: number, dados: FormularioHospede) {
    await executarComAlerta(`/api/hospedes/${id}`, {
      method: "PUT",
      body: JSON.stringify(dados),
    });
  }

  async function excluirHospede(id: number) {
    return executarExclusao(`/api/hospedes/${id}`);
  }

  async function criarAcomodacao(dados: FormularioAcomodacao) {
    await executarComAlerta("/api/acomodacoes", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  }

  async function editarAcomodacao(id: number, dados: FormularioAcomodacao) {
    await executarComAlerta(`/api/acomodacoes/${id}`, {
      method: "PUT",
      body: JSON.stringify(dados),
    });
  }

  async function excluirAcomodacao(id: number) {
    return executarExclusao(`/api/acomodacoes/${id}`);
  }

  async function criarHospedagem(hospedeIds: number[], acomodacaoId: number) {
    await executarComAlerta("/api/hospedagens", {
      method: "POST",
      body: JSON.stringify({ hospedeIds, acomodacaoId }),
    });
  }

  async function excluirHospedagem(id: number) {
    const erro = await executarExclusao(`/api/hospedagens/${id}`);
    if (erro) alert(erro);
  }

  const value: AtlantisContextValue = {
    hospedes,
    titulares,
    acomodacoes,
    hospedagens,
    criarHospede,
    editarHospede,
    excluirHospede,
    obterTitular,
    listarDependentes,
    criarAcomodacao,
    editarAcomodacao,
    excluirAcomodacao,
    criarHospedagem,
    excluirHospedagem,
    hospedesOcupados,
    acomodacoesOcupadas,
  };

  return <AtlantisContext.Provider value={value}>{children}</AtlantisContext.Provider>;
}

export function useAtlantis() {
  const context = useContext(AtlantisContext);

  if (!context) {
    throw new Error("useAtlantis precisa estar dentro do AtlantisProvider.");
  }

  return context;
}
