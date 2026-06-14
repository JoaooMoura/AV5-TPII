import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const acomodacoes = [
  {
    nome: "Solteiro Simples",
    descricao: "Acomodação simples para solteiro(a)",
    camaSolteiro: 1,
    camaCasal: 0,
    suite: 1,
    climatizacao: true,
    garagem: 0,
    categoria: "solteiro",
  },
  {
    nome: "Solteiro Mais",
    descricao: "Acomodação com garagem para solteiro(a)",
    camaSolteiro: 0,
    camaCasal: 1,
    suite: 1,
    climatizacao: true,
    garagem: 1,
    categoria: "solteiro",
  },
  {
    nome: "Casal Simples",
    descricao: "Acomodação simples para casal",
    camaSolteiro: 0,
    camaCasal: 1,
    suite: 1,
    climatizacao: true,
    garagem: 1,
    categoria: "casal",
  },
  {
    nome: "Família Simples",
    descricao: "Acomodação para família com até duas crianças",
    camaSolteiro: 2,
    camaCasal: 1,
    suite: 1,
    climatizacao: true,
    garagem: 1,
    categoria: "familia",
  },
  {
    nome: "Família Mais",
    descricao: "Acomodação para família com até cinco crianças",
    camaSolteiro: 5,
    camaCasal: 1,
    suite: 2,
    climatizacao: true,
    garagem: 2,
    categoria: "familia",
  },
  {
    nome: "Família Super",
    descricao: "Acomodação para até duas famílias, casal e três crianças cada",
    camaSolteiro: 6,
    camaCasal: 2,
    suite: 3,
    climatizacao: true,
    garagem: 2,
    categoria: "familia",
  },
];

async function executar() {
  const [totalHospedes, totalAcomodacoes] = await Promise.all([
    prisma.hospede.count(),
    prisma.acomodacao.count(),
  ]);

  if (totalAcomodacoes === 0) {
    await prisma.acomodacao.createMany({ data: acomodacoes });
  }

  if (totalHospedes > 0) {
    return;
  }

  const joao = await prisma.hospede.create({
    data: {
      nome: "João Silva",
      nomeSocial: "",
      dataNascimento: new Date("1985-04-12T00:00:00.000Z"),
      dataCadastro: new Date("2026-05-18T00:00:00.000Z"),
      endereco: {
        create: {
          rua: "Rua das Palmeiras",
          bairro: "Jardim Atlântico",
          cidade: "Hortolândia",
          estado: "SP",
          pais: "Brasil",
          codigoPostal: "13184-000",
        },
      },
      telefones: {
        create: {
          ddd: "19",
          numero: "99999-1111",
        },
      },
      documentos: {
        create: {
          tipo: "CPF",
          numero: "111.222.333-44",
          dataExpedicao: new Date("2015-03-10T00:00:00.000Z"),
        },
      },
    },
  });

  await prisma.hospede.create({
    data: {
      nome: "Maria Oliveira",
      nomeSocial: "Maria",
      dataNascimento: new Date("2012-09-21T00:00:00.000Z"),
      dataCadastro: new Date("2026-05-18T00:00:00.000Z"),
      titularId: joao.id,
      endereco: {
        create: {
          rua: "Rua das Palmeiras",
          bairro: "Jardim Atlântico",
          cidade: "Hortolândia",
          estado: "SP",
          pais: "Brasil",
          codigoPostal: "13184-000",
        },
      },
      telefones: {
        create: {
          ddd: "19",
          numero: "99999-1111",
        },
      },
      documentos: {
        create: {
          tipo: "RG",
          numero: "22.333.444-5",
          dataExpedicao: new Date("2020-07-03T00:00:00.000Z"),
        },
      },
    },
  });

  await prisma.hospede.create({
    data: {
      nome: "Carlos Mendes",
      nomeSocial: "",
      dataNascimento: new Date("1991-11-05T00:00:00.000Z"),
      dataCadastro: new Date("2026-05-20T00:00:00.000Z"),
      endereco: {
        create: {
          rua: "Avenida Central",
          bairro: "Centro",
          cidade: "Campinas",
          estado: "SP",
          pais: "Brasil",
          codigoPostal: "13010-000",
        },
      },
      telefones: {
        create: {
          ddd: "19",
          numero: "98888-2222",
        },
      },
      documentos: {
        create: {
          tipo: "CPF",
          numero: "333.444.555-66",
          dataExpedicao: new Date("2016-08-14T00:00:00.000Z"),
        },
      },
    },
  });
}

executar()
  .then(() => prisma.$disconnect())
  .catch(async (erro) => {
    console.error(erro);
    await prisma.$disconnect();
    process.exit(1);
  });
