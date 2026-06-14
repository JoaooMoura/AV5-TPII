# Atlantis AV5

Aplicação web completa desenvolvida a partir da interface da AV4, com API TypeScript e persistência em SQLite usando Prisma ORM.

## Funcionalidades

- CRUD de hóspedes titulares e dependentes
- Herança de endereço e telefone do titular para dependentes
- Listagem de dependentes e identificação do titular
- CRUD de acomodações
- Registro e encerramento de hospedagens
- Bloqueio de exclusão para hóspedes e acomodações em uso
- Persistência das informações no banco de dados

## Executar

```bash
npm install
npm run setup
npm run dev
```

A interface será aberta em `http://localhost:3000` e a API será executada em `http://localhost:3001`.

## Produção

```bash
npm run build
npm start
```

A aplicação completa será executada em `http://localhost:3001`.

## Banco de dados

O schema está em `prisma/schema.prisma`.

```bash
npm run db:migrate
npm run db:seed
```
