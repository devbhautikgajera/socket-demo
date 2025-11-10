import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
// Import controllers when created
// import { getWorkspaces, createWorkspace, updateWorkspace, deleteWorkspace } from '../controllers/workspace.controller';

const router = Router();

router.use(authenticateToken);

// Placeholder routes - implement controllers
// router.get('/', getWorkspaces);
// router.post('/', createWorkspace);
// router.get('/:id', getWorkspace);
// router.put('/:id', updateWorkspace);
// router.delete('/:id', deleteWorkspace);

export default router;

