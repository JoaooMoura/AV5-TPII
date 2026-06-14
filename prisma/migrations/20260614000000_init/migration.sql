CREATE TABLE "Hospede" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "nomeSocial" TEXT NOT NULL DEFAULT '',
    "dataNascimento" DATETIME NOT NULL,
    "dataCadastro" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "titularId" INTEGER,
    CONSTRAINT "Hospede_titularId_fkey" FOREIGN KEY ("titularId") REFERENCES "Hospede" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "Endereco" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rua" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "codigoPostal" TEXT NOT NULL,
    "hospedeId" INTEGER NOT NULL,
    CONSTRAINT "Endereco_hospedeId_fkey" FOREIGN KEY ("hospedeId") REFERENCES "Hospede" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Telefone" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ddd" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "hospedeId" INTEGER NOT NULL,
    CONSTRAINT "Telefone_hospedeId_fkey" FOREIGN KEY ("hospedeId") REFERENCES "Hospede" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Documento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numero" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "dataExpedicao" DATETIME NOT NULL,
    "hospedeId" INTEGER NOT NULL,
    CONSTRAINT "Documento_hospedeId_fkey" FOREIGN KEY ("hospedeId") REFERENCES "Hospede" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Acomodacao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "camaSolteiro" INTEGER NOT NULL,
    "camaCasal" INTEGER NOT NULL,
    "suite" INTEGER NOT NULL,
    "climatizacao" BOOLEAN NOT NULL,
    "garagem" INTEGER NOT NULL,
    "categoria" TEXT NOT NULL
);

CREATE TABLE "Hospedagem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dataEntrada" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acomodacaoId" INTEGER NOT NULL,
    CONSTRAINT "Hospedagem_acomodacaoId_fkey" FOREIGN KEY ("acomodacaoId") REFERENCES "Acomodacao" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "HospedagemHospede" (
    "hospedagemId" INTEGER NOT NULL,
    "hospedeId" INTEGER NOT NULL,

    PRIMARY KEY ("hospedagemId", "hospedeId"),
    CONSTRAINT "HospedagemHospede_hospedagemId_fkey" FOREIGN KEY ("hospedagemId") REFERENCES "Hospedagem" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "HospedagemHospede_hospedeId_fkey" FOREIGN KEY ("hospedeId") REFERENCES "Hospede" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Endereco_hospedeId_key" ON "Endereco"("hospedeId");

CREATE UNIQUE INDEX "Hospedagem_acomodacaoId_key" ON "Hospedagem"("acomodacaoId");

CREATE UNIQUE INDEX "HospedagemHospede_hospedeId_key" ON "HospedagemHospede"("hospedeId");
