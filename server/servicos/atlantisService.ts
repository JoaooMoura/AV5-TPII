import { Prisma } from "@prisma/client";
import { ErroHttp } from "../erroHttp";
import { prisma } from "../prisma";
import {
  AcomodacaoEntrada,
  EnderecoEntrada,
  HospedagemEntrada,
  HospedeEntrada,
  TelefoneEntrada,
} from "../tipos";

const categorias = ["solteiro", "casal", "familia"];
const tiposDocumento = ["CPF", "RG", "Passaporte"];

function texto(valor: unknown) {
  return typeof valor === "string" ? valor.trim() : "";
}

function data(valor: unknown, campo: string) {
  const valorTexto = texto(valor);
  const resultado = new Date(`${valorTexto}T00:00:00.000Z`);

  if (!valorTexto || Number.isNaN(resultado.getTime())) {
    throw new ErroHttp(400, `Informe ${campo}.`);
  }

  return resultado;
}

function inteiro(valor: unknown, campo: string) {
  const resultado = Number(valor);

  if (!Number.isInteger(resultado) || resultado < 0) {
    throw new ErroHttp(400, `${campo} deve ser um número inteiro não negativo.`);
  }

  return resultado;
}

function validarEndereco(endereco: EnderecoEntrada) {
  const resultado = {
    rua: texto(endereco?.rua),
    bairro: texto(endereco?.bairro),
    cidade: texto(endereco?.cidade),
    estado: texto(endereco?.estado),
    pais: texto(endereco?.pais),
    codigoPostal: texto(endereco?.codigoPostal),
  };

  if (Object.values(resultado).some((valor) => !valor)) {
    throw new ErroHttp(400, "Informe todos os dados do endereço.");
  }

  return resultado;
}

function validarTelefone(telefone: TelefoneEntrada) {
  const resultado = {
    ddd: texto(telefone?.ddd),
    numero: texto(telefone?.numero),
  };

  if (!resultado.ddd || !resultado.numero) {
    throw new ErroHttp(400, "Informe o DDD e o número do telefone.");
  }

  return resultado;
}

function validarHospede(dados: HospedeEntrada) {
  const nome = texto(dados?.nome);
  const nomeSocial = texto(dados?.nomeSocial);
  const tipo = texto(dados?.documento?.tipo);
  const numero = texto(dados?.documento?.numero);

  if (!nome) {
    throw new ErroHttp(400, "Informe o nome do hóspede.");
  }

  if (!tiposDocumento.includes(tipo)) {
    throw new ErroHttp(400, "Informe um tipo de documento válido.");
  }

  if (!numero) {
    throw new ErroHttp(400, "Informe o número do documento.");
  }

  return {
    nome,
    nomeSocial,
    dataNascimento: data(dados?.dataNascimento, "a data de nascimento"),
    documento: {
      tipo,
      numero,
      dataExpedicao: data(dados?.documento?.dataExpedicao, "a data de expedição do documento"),
    },
    titularId: dados.titularId ? Number(dados.titularId) : undefined,
  };
}

function validarAcomodacao(dados: AcomodacaoEntrada) {
  const nome = texto(dados?.nome);
  const descricao = texto(dados?.descricao);
  const categoria = texto(dados?.categoria);
  const camaSolteiro = inteiro(dados?.camaSolteiro, "Cama solteiro");
  const camaCasal = inteiro(dados?.camaCasal, "Cama casal");

  if (!nome || !descricao) {
    throw new ErroHttp(400, "Informe o nome e a descrição da acomodação.");
  }

  if (!categorias.includes(categoria)) {
    throw new ErroHttp(400, "Informe uma categoria válida.");
  }

  if (camaSolteiro + camaCasal === 0) {
    throw new ErroHttp(400, "Informe pelo menos uma cama.");
  }

  return {
    nome,
    descricao,
    camaSolteiro,
    camaCasal,
    suite: inteiro(dados?.suite, "Suíte"),
    climatizacao: Boolean(dados?.climatizacao),
    garagem: inteiro(dados?.garagem, "Garagem"),
    categoria,
  };
}

async function obterContatoTitular(titularId: number) {
  const titular = await prisma.hospede.findFirst({
    where: {
      id: titularId,
      titularId: null,
    },
    include: {
      endereco: true,
      telefones: {
        take: 1,
      },
    },
  });

  if (!titular?.endereco || !titular.telefones[0]) {
    throw new ErroHttp(400, "Titular responsável não encontrado.");
  }

  return {
    endereco: {
      rua: titular.endereco.rua,
      bairro: titular.endereco.bairro,
      cidade: titular.endereco.cidade,
      estado: titular.endereco.estado,
      pais: titular.endereco.pais,
      codigoPostal: titular.endereco.codigoPostal,
    },
    telefone: {
      ddd: titular.telefones[0].ddd,
      numero: titular.telefones[0].numero,
    },
  };
}

async function atualizarContato(
  transacao: Prisma.TransactionClient,
  hospedeId: number,
  endereco: EnderecoEntrada,
  telefone: TelefoneEntrada
) {
  await transacao.endereco.upsert({
    where: { hospedeId },
    update: endereco,
    create: {
      ...endereco,
      hospedeId,
    },
  });

  await transacao.telefone.deleteMany({ where: { hospedeId } });
  await transacao.telefone.create({
    data: {
      ...telefone,
      hospedeId,
    },
  });
}

async function atualizarDocumento(
  transacao: Prisma.TransactionClient,
  hospedeId: number,
  documento: {
    tipo: string;
    numero: string;
    dataExpedicao: Date;
  }
) {
  await transacao.documento.deleteMany({ where: { hospedeId } });
  await transacao.documento.create({
    data: {
      ...documento,
      hospedeId,
    },
  });
}

export async function obterDados() {
  const [hospedes, acomodacoes, hospedagens] = await Promise.all([
    prisma.hospede.findMany({
      include: {
        endereco: true,
        telefones: true,
        documentos: true,
        dependentes: {
          select: {
            id: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    }),
    prisma.acomodacao.findMany({
      orderBy: {
        id: "asc",
      },
    }),
    prisma.hospedagem.findMany({
      include: {
        hospedes: {
          select: {
            hospedeId: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    }),
  ]);

  return {
    hospedes: hospedes.map((hospede) => ({
      id: hospede.id,
      nome: hospede.nome,
      nomeSocial: hospede.nomeSocial,
      dataNascimento: hospede.dataNascimento.toISOString().slice(0, 10),
      dataCadastro: hospede.dataCadastro.toISOString().slice(0, 10),
      telefones: hospede.telefones.map((telefone) => ({
        ddd: telefone.ddd,
        numero: telefone.numero,
      })),
      endereco: hospede.endereco
        ? {
            rua: hospede.endereco.rua,
            bairro: hospede.endereco.bairro,
            cidade: hospede.endereco.cidade,
            estado: hospede.endereco.estado,
            pais: hospede.endereco.pais,
            codigoPostal: hospede.endereco.codigoPostal,
          }
        : {
            rua: "",
            bairro: "",
            cidade: "",
            estado: "",
            pais: "",
            codigoPostal: "",
          },
      documentos: hospede.documentos.map((documento) => ({
        numero: documento.numero,
        tipo: documento.tipo,
        dataExpedicao: documento.dataExpedicao.toISOString().slice(0, 10),
      })),
      dependentesIds: hospede.dependentes.map((dependente) => dependente.id),
      titularId: hospede.titularId ?? undefined,
    })),
    acomodacoes,
    hospedagens: hospedagens.map((hospedagem) => ({
      id: hospedagem.id,
      hospedeIds: hospedagem.hospedes.map((item) => item.hospedeId),
      acomodacaoId: hospedagem.acomodacaoId,
      dataEntrada: hospedagem.dataEntrada.toLocaleDateString("pt-BR", {
        timeZone: "UTC",
      }),
    })),
  };
}

export async function criarHospede(dadosEntrada: HospedeEntrada) {
  const dados = validarHospede(dadosEntrada);
  const contato = dados.titularId
    ? await obterContatoTitular(dados.titularId)
    : {
        endereco: validarEndereco(dadosEntrada.endereco),
        telefone: validarTelefone(dadosEntrada.telefone),
      };

  await prisma.hospede.create({
    data: {
      nome: dados.nome,
      nomeSocial: dados.nomeSocial,
      dataNascimento: dados.dataNascimento,
      titularId: dados.titularId,
      endereco: {
        create: contato.endereco,
      },
      telefones: {
        create: contato.telefone,
      },
      documentos: {
        create: dados.documento,
      },
    },
  });
}

export async function editarHospede(id: number, dadosEntrada: HospedeEntrada) {
  const dados = validarHospede(dadosEntrada);
  const original = await prisma.hospede.findUnique({
    where: { id },
    include: {
      dependentes: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!original) {
    throw new ErroHttp(404, "Hóspede não encontrado.");
  }

  const ehDependente = Boolean(original.titularId);

  if (ehDependente && !dados.titularId) {
    throw new ErroHttp(400, "Selecione o titular responsável pelo dependente.");
  }

  const contato = ehDependente
    ? await obterContatoTitular(dados.titularId as number)
    : {
        endereco: validarEndereco(dadosEntrada.endereco),
        telefone: validarTelefone(dadosEntrada.telefone),
      };

  await prisma.$transaction(async (transacao) => {
    await transacao.hospede.update({
      where: { id },
      data: {
        nome: dados.nome,
        nomeSocial: dados.nomeSocial,
        dataNascimento: dados.dataNascimento,
        titularId: ehDependente ? dados.titularId : null,
      },
    });

    await atualizarContato(transacao, id, contato.endereco, contato.telefone);
    await atualizarDocumento(transacao, id, dados.documento);

    if (!ehDependente) {
      for (const dependente of original.dependentes) {
        await atualizarContato(transacao, dependente.id, contato.endereco, contato.telefone);
      }
    }
  });
}

export async function excluirHospede(id: number) {
  const hospede = await prisma.hospede.findUnique({
    where: { id },
    include: {
      dependentes: {
        select: {
          id: true,
        },
      },
      hospedagens: {
        select: {
          hospedagemId: true,
        },
      },
    },
  });

  if (!hospede) {
    throw new ErroHttp(404, "Hóspede não encontrado.");
  }

  if (hospede.dependentes.length > 0) {
    throw new ErroHttp(409, "Não é possível excluir um titular com dependentes vinculados.");
  }

  if (hospede.hospedagens.length > 0) {
    throw new ErroHttp(409, "Não é possível excluir um hóspede que está em uma hospedagem ativa.");
  }

  await prisma.hospede.delete({ where: { id } });
}

export async function criarAcomodacao(dadosEntrada: AcomodacaoEntrada) {
  await prisma.acomodacao.create({
    data: validarAcomodacao(dadosEntrada),
  });
}

export async function editarAcomodacao(id: number, dadosEntrada: AcomodacaoEntrada) {
  const acomodacao = await prisma.acomodacao.findUnique({ where: { id } });

  if (!acomodacao) {
    throw new ErroHttp(404, "Acomodação não encontrada.");
  }

  await prisma.acomodacao.update({
    where: { id },
    data: validarAcomodacao(dadosEntrada),
  });
}

export async function excluirAcomodacao(id: number) {
  const acomodacao = await prisma.acomodacao.findUnique({
    where: { id },
    include: {
      hospedagem: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!acomodacao) {
    throw new ErroHttp(404, "Acomodação não encontrada.");
  }

  if (acomodacao.hospedagem) {
    throw new ErroHttp(409, "Não é possível excluir uma acomodação ocupada por hospedagem ativa.");
  }

  await prisma.acomodacao.delete({ where: { id } });
}

export async function criarHospedagem(dados: HospedagemEntrada) {
  const hospedeIds = Array.from(new Set(dados?.hospedeIds?.map(Number) ?? []));
  const acomodacaoId = Number(dados?.acomodacaoId);

  if (hospedeIds.length === 0 || !Number.isInteger(acomodacaoId)) {
    throw new ErroHttp(400, "Selecione hóspedes e uma acomodação.");
  }

  const [totalHospedes, acomodacao, hospedesOcupados] = await Promise.all([
    prisma.hospede.count({
      where: {
        id: {
          in: hospedeIds,
        },
      },
    }),
    prisma.acomodacao.findUnique({
      where: { id: acomodacaoId },
      include: {
        hospedagem: {
          select: {
            id: true,
          },
        },
      },
    }),
    prisma.hospedagemHospede.count({
      where: {
        hospedeId: {
          in: hospedeIds,
        },
      },
    }),
  ]);

  if (totalHospedes !== hospedeIds.length) {
    throw new ErroHttp(400, "Um ou mais hóspedes não foram encontrados.");
  }

  if (!acomodacao) {
    throw new ErroHttp(404, "Acomodação não encontrada.");
  }

  if (acomodacao.hospedagem) {
    throw new ErroHttp(409, "A acomodação selecionada já está ocupada.");
  }

  if (hospedesOcupados > 0) {
    throw new ErroHttp(409, "Um ou mais hóspedes já estão em uma hospedagem ativa.");
  }

  await prisma.hospedagem.create({
    data: {
      acomodacaoId,
      hospedes: {
        create: hospedeIds.map((hospedeId) => ({
          hospedeId,
        })),
      },
    },
  });
}

export async function excluirHospedagem(id: number) {
  const hospedagem = await prisma.hospedagem.findUnique({ where: { id } });

  if (!hospedagem) {
    throw new ErroHttp(404, "Hospedagem não encontrada.");
  }

  await prisma.hospedagem.delete({ where: { id } });
}
