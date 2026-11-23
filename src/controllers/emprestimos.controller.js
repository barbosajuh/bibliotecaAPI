import * as emprestimosService from '../services/emprestimos.service.js';

// Lista todos os empréstimos
export async function listar(req, res) {
  try {
    const emprestimos = await emprestimosService.listarEmprestimos();

    return res.status(200).json(emprestimos);
  } catch (erro) {
    return res.status(erro.status || 500).json({
      mensagem: erro.message
    });
  }
}

// Cadastra um novo empréstimo
export async function cadastrar(req, res) {
  try {
    const novoEmprestimo = await emprestimosService.cadastrarEmprestimo(req.body);

    return res.status(201).json(novoEmprestimo);
  } catch (erro) {
    return res.status(erro.status || 500).json({
      mensagem: erro.message
    });
  }
}

// Realiza a devolução de um empréstimo
export async function devolver(req, res) {
  try {
    const resultado = await emprestimosService.devolverEmprestimo(req.params.id);

    return res.status(200).json(resultado);
  } catch (erro) {
    return res.status(erro.status || 500).json({
      mensagem: erro.message
    });
  }
}