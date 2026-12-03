
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const url = process.env.MONGODB_URI;
const nomeBanco = process.env.MONGO_DB;
if (!url) {
  throw new Error('MONGODB_URI não foi encontrada no arquivo .env');
}

const cliente = new MongoClient(url);

let banco;

export async function conectarBanco() {
  try {
    await cliente.connect();

    banco = cliente.db(nomeBanco);

    console.log('MongoDB conectado com sucesso!');

    return banco;
  } catch (erro) {
    console.error('Erro ao conectar ao MongoDB:', erro);
    throw erro;
  }
}

export function obterColecao(nomeColecao) {
  if (!banco) {
    throw new Error('Banco de dados não conectado!');
  }

  return banco.collection(nomeColecao);
};
