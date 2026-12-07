import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const client = new MongoClient(process.env.MONGODB_URI);

export async function conectarBanco() {
    try {
        await client.connect();
        console.log('MongoDB conectado com sucesso!');

        db = client.db(process.env.MONGO_DB);
return db;

    } catch (erro) {
        console.error('Erro ao conectar ao MongoDB:', erro);
        throw erro;
    }
}

let db;

export function obterColecao(nomeColecao) {
    if (!db) {
        throw new Error('Banco de dados não conectado!');
    }

    return db.collection(nomeColecao);
}
