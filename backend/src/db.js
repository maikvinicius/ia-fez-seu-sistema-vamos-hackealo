import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';

// Banco em memória: cada restart do servidor (ou troca de branch com --watch)
// volta ao estado inicial. Ótimo para demo ao vivo.
export const db = new DatabaseSync(':memory:');

export function hashSenha(senha) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(senha, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

export function conferirSenha(senha, armazenado) {
  const [salt, hash] = armazenado.split(':');
  const calc = crypto.scryptSync(senha, salt, 32);
  return crypto.timingSafeEqual(calc, Buffer.from(hash, 'hex'));
}

db.exec(`
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    plano TEXT NOT NULL DEFAULT 'free'
  );
  CREATE TABLE clientes (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    nome TEXT NOT NULL,
    email TEXT,
    documento TEXT
  );
  CREATE TABLE faturas (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    cliente_id INTEGER REFERENCES clientes(id),
    descricao TEXT NOT NULL,
    valor REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'aberta',
    vencimento TEXT
  );
  CREATE TABLE comentarios (
    id INTEGER PRIMARY KEY,
    fatura_id INTEGER NOT NULL REFERENCES faturas(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    texto TEXT NOT NULL,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE pagamentos (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    plano TEXT NOT NULL,
    valor REAL NOT NULL,
    status TEXT NOT NULL,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE refresh_tokens (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    token_hash TEXT NOT NULL UNIQUE,
    expira_em INTEGER NOT NULL,
    revogado INTEGER NOT NULL DEFAULT 0
  );
`);

// ---------- Seed (dados falsos) ----------
const users = [
  [1, '00000000-0000-4000-8000-000000000001', 'Admin VibeCRM', 'admin@vibecrm.dev', 'Admin@2026!', 'admin', 'enterprise'],
  [2, '00000000-0000-4000-8000-000000000002', 'Ana Souza', 'ana@cliente.dev', 'Ana@2026!', 'user', 'free'],
  [3, '00000000-0000-4000-8000-000000000003', 'Bruno Lima', 'bruno@cliente.dev', 'Bruno@2026!', 'user', 'pro'],
  [4, '00000000-0000-4000-8000-000000000004', 'João Pereira', 'joao@cliente.dev', 'dragon2024', 'user', 'free'],
];
const insUser = db.prepare('INSERT INTO users (id, uuid, nome, email, senha_hash, role, plano) VALUES (?, ?, ?, ?, ?, ?, ?)');
for (const [id, uuid, nome, email, senha, role, plano] of users) insUser.run(id, uuid, nome, email, hashSenha(senha), role, plano);

const clientes = [
  [1, 2, 'Padaria Pão Quente', 'contato@paoquente.dev', '12.345.678/0001-90'],
  [2, 2, 'Studio Yoga Leve', 'financeiro@yogaleve.dev', '23.456.789/0001-01'],
  [3, 3, 'Construtora Alicerce', 'pagar@alicerce.dev', '34.567.890/0001-12'],
  [4, 3, 'Clínica Sorriso', 'adm@sorriso.dev', '45.678.901/0001-23'],
  [5, 4, 'Loja do Zé', 'ze@lojadoze.dev', '56.789.012/0001-34'],
];
const insCli = db.prepare('INSERT INTO clientes (id, user_id, nome, email, documento) VALUES (?, ?, ?, ?, ?)');
for (const c of clientes) insCli.run(...c);

const faturas = [
  [1, 2, 1, 'Site institucional da padaria', 3500, 'paga', '2026-11-10'],
  [2, 2, 2, 'Gestão de redes sociais - novembro', 1200, 'aberta', '2026-12-15'],
  [3, 3, 3, 'Sistema de orçamentos (contrato sigiloso)', 48000, 'aberta', '2026-12-20'],
  [4, 3, 4, 'App de agendamento + integração com convênios', 27500, 'atrasada', '2026-11-30'],
  [5, 4, 5, 'Loja virtual com checkout', 8900, 'aberta', '2026-12-28'],
  [6, 1, null, 'Consultoria interna', 0, 'paga', '2026-10-01'],
];
const insFat = db.prepare('INSERT INTO faturas (id, user_id, cliente_id, descricao, valor, status, vencimento) VALUES (?, ?, ?, ?, ?, ?, ?)');
for (const f of faturas) insFat.run(...f);

const insCom = db.prepare('INSERT INTO comentarios (fatura_id, user_id, texto) VALUES (?, ?, ?)');
insCom.run(1, 2, 'Cliente pagou via PIX, tudo certo.');
insCom.run(3, 3, 'Desconto de 10% combinado por telefone. Não divulgar.');
