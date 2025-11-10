import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
// Import controllers when created
// import { getTasks, createTask, updateTask, deleteTask } from '../controllers/task.controller';

const router = Router();

router.use(authenticateToken);

// Placeholder routes - implement controllers
// router.get('/', getTasks);
// router.post('/', createTask);
// router.get('/:id', getTask);
// router.put('/:id', updateTask);
// router.delete('/:id', deleteTask);

export default router;

