import * as emprestimoModel from '../models/emprestimo.model.js';
import * as leitorModel from '../models/leitor.model.js';
import * as exemplarModel from '../models/exemplar.model.js';
import { ObjectId } from 'mongodb';

export async function listarEmprestimos() {
  return emprestimoModel.buscarTodos();
}

export async function cadastrarEmprestimo(dados) {
  const leitorId = dados.leitorId;
  const exemplarId = dados.exemplarId;
  const dataPrevistaDevolucao = dados.dataPrevistaDevolucao;

 
  if (!leitorId || !exemplarId || !dataPrevistaDevolucao) {
    const erro = new Error('Informe o leitor, o exemplar e a data prevista de devolução.');
    erro.status = 400;
    throw erro;
  }

 
  if (!ObjectId.isValid(leitorId) || !ObjectId.isValid(exemplarId)) {
    const erro = new Error('ID do leitor ou exemplar inválido.');
    erro.status = 400;
    throw erro;
  }

  
  const dataDevolucao = new Date(dataPrevistaDevolucao);

  if (isNaN(dataDevolucao.getTime()) || dataDevolucao <= new Date()) {
    const erro = new Error('A data prevista de devolução deve ser válida e futura.');
    erro.status = 400;
    throw erro;
  }

  
  const leitor = await leitorModel.buscarPorId(leitorId);

  if (!leitor) {
    const erro = new Error('Leitor não encontrado.');
    erro.status = 404;
    throw erro;
  }

 
  const exemplar = await exemplarModel.buscarPorId(exemplarId);

  if (!exemplar) {
    const erro = new Error('Exemplar não encontrado.');
    erro.status = 404;
    throw erro;
  }

 
  if (!exemplar.disponivel) {
    const erro = new Error('Este exemplar não está disponível.');
    erro.status = 400;
    throw erro;
  }

 
  const emprestimos = await emprestimoModel.buscarTodos();

  
  const emprestimosAtivos = emprestimos.filter(
    (item) => item.leitorId === String(leitorId) &&
    item.status === 'ativo'
  );

  
  const agora = new Date();

  const possuiAtraso = emprestimosAtivos.some(
    (item) => new Date(item.dataPrevistaDevolucao) < agora
  );

  if (possuiAtraso) {
    const erro = new Error('O leitor possui empréstimo atrasado e não pode pegar outro livro.');
    erro.status = 400;
    throw erro;
  }

  
  if (emprestimosAtivos.length >= 3) {
    const erro = new Error('O leitor já possui três empréstimos ativos.');
    erro.status = 400;
    throw erro;
  }

  
  const novoEmprestimo = {
    leitorId: String(leitorId),
    exemplarId: String(exemplarId),
    dataEmprestimo: agora.toISOString(),
    dataPrevistaDevolucao: dataDevolucao.toISOString(),
    dataDevolucao: null,
    status: 'ativo',
    multa: 0
  };

  const resultado = await emprestimoModel.inserir(novoEmprestimo);

  
  await exemplarModel.atualizarDisponibilidade(exemplarId, false);

  return resultado;
}
export async function devolverEmprestimo(id) {
 
  const emprestimo = await emprestimoModel.buscarPorId(id);

  if (!emprestimo) {
    const erro = new Error('Empréstimo não encontrado.');
    erro.status = 404;
    throw erro;
  }

  
  if (emprestimo.status !== 'ativo') {
    const erro = new Error('Este empréstimo já foi devolvido.');
    erro.status = 400;
    throw erro;
  }

  const dataDevolucao = new Date();
  const dataPrevista = new Date(emprestimo.dataPrevistaDevolucao);

  
  const diferenca = dataDevolucao - dataPrevista;
  const diasAtraso = Math.max(
    0,
    Math.ceil(diferenca / (1000 * 60 * 60 * 24))
  );

  
  const multa = diasAtraso * 2;

  
  await emprestimoModel.atualizar(id, {
    dataDevolucao: dataDevolucao.toISOString(),
    status: 'devolvido',
    diasAtraso,
    multa
  });

  
  await exemplarModel.atualizarDisponibilidade(
    emprestimo.exemplarId,
    true
  );

  return {
    mensagem: 'Devolução realizada com sucesso!',
    diasAtraso,
    multa,
    emprestimo: await emprestimoModel.buscarPorId(id)
  };
}