import dotenv from 'dotenv';
import app from './app.js';
import { conectarBanco } from './config/database.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    // Primeiro conecta ao MongoDB
    await conectarBanco();

    // Depois inicia o servidor Express
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });

  } catch (erro) {
    console.error('Erro ao iniciar o servidor:', erro);
    process.exit(1);
  }
}

iniciarServidor();