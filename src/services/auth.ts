import * as Crypto from 'expo-crypto';
import type { Instituicao, Sessao, TipoUsuario, Usuario } from '../types/models';
import {
  buildInstituicao,
  buildUsuario,
  getInstituicao,
  getUsuario,
  saveInstituicao,
  saveUsuario,
} from './storage';

/**
 * Autenticação LOCAL (sem backend): o cadastro grava a conta no AsyncStorage
 * com a senha hasheada (SHA-256) e o login valida contra essa conta.
 * Quando o backend existir, só este módulo muda.
 */

export type AuthResult = { ok: true; sessao: Sessao } | { ok: false; error: string };

async function hashPassword(senha: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, senha);
}

function buildSessao(tipoUsuario: TipoUsuario, email: string): Sessao {
  return { tipoUsuario, email, criadoEm: new Date().toISOString() };
}

export interface CadastroDoadorData {
  nomeCompleto: string;
  email: string;
  telefone: string;
  cpf: string;
  senha: string;
}

export interface CadastroInstituicaoData {
  nome: string;
  emailContato: string;
  telefone: string;
  cnpj: string;
  areaAtuacao: string;
  senha: string;
}

export async function registerDoador(data: CadastroDoadorData): Promise<AuthResult> {
  const email = data.email.trim().toLowerCase();
  const existing = await getUsuario();
  if (existing?.email && existing.email.toLowerCase() === email) {
    return { ok: false, error: 'Este e-mail já está cadastrado. Faça login.' };
  }

  const senhaHash = await hashPassword(data.senha);
  const usuario: Usuario = buildUsuario({
    nomeCompleto: data.nomeCompleto.trim(),
    email,
    telefone: data.telefone,
    cpf: data.cpf,
    senhaHash,
  });
  await saveUsuario(usuario);
  return { ok: true, sessao: buildSessao('doador', email) };
}

export async function registerInstituicao(data: CadastroInstituicaoData): Promise<AuthResult> {
  const email = data.emailContato.trim().toLowerCase();
  const existing = await getInstituicao();
  if (existing?.emailContato && existing.emailContato.toLowerCase() === email) {
    return { ok: false, error: 'Este e-mail já está cadastrado. Faça login.' };
  }

  const senhaHash = await hashPassword(data.senha);
  const instituicao: Instituicao = buildInstituicao({
    nome: data.nome.trim(),
    emailContato: email,
    telefone: data.telefone,
    cnpj: data.cnpj,
    areaAtuacao: data.areaAtuacao.trim(),
    senhaHash,
  });
  await saveInstituicao(instituicao);
  return { ok: true, sessao: buildSessao('institucional', email) };
}

export async function loginDemonstracao(): Promise<AuthResult> {
  const email = 'demo@clareo.com.br';
  const existente = await getUsuario();
  if (!existente) {
    await saveUsuario(
      buildUsuario({
        nomeCompleto: 'Doador Demonstração',
        email,
        cidade: 'Ribeirão Preto',
        uf: 'SP',
      }),
    );
  }
  return { ok: true, sessao: buildSessao('doador', existente?.email ?? email) };
}

export async function login(
  tipo: TipoUsuario,
  email: string,
  senha: string,
): Promise<AuthResult> {
  const emailNorm = email.trim().toLowerCase();

  let contaEmail: string | undefined;
  let contaSenhaHash: string | undefined;
  if (tipo === 'doador') {
    const conta = await getUsuario();
    contaEmail = conta?.email;
    contaSenhaHash = conta?.senhaHash;
  } else {
    const conta = await getInstituicao();
    contaEmail = conta?.emailContato;
    contaSenhaHash = conta?.senhaHash;
  }

  if (!contaEmail || contaEmail.toLowerCase() !== emailNorm) {
    return { ok: false, error: 'Conta não encontrada. Crie uma conta.' };
  }

  const senhaHash = await hashPassword(senha);
  if (contaSenhaHash !== senhaHash) {
    return { ok: false, error: 'Senha incorreta.' };
  }

  return { ok: true, sessao: buildSessao(tipo, contaEmail) };
}
