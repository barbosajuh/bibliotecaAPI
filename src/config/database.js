
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI);

let db;

export async function conectarBanco() {
    try {
        await client.connect();

        db = client.db();

        console.log("MongoDB conectado com sucesso!");

    } catch (erro) {
        console.error("Erro ao conectar ao MongoDB:", erro);
        throw erro;
    }
}

export function obterColecao(nomeColecao) {
    if (!db) {
        throw new Error("Banco de dados não conectado!");
    }

    return db.collection(nomeColecao);
}

export default client;
