import { Router } from 'express';
import * as emprestimosController from '../controllers/emprestimos.controller.js';

const router = Router();

router.get('/', emprestimosController.listar);
router.post('/', emprestimosController.cadastrar);
router.put('/:id/devolver', emprestimosController.devolver);

export default router;