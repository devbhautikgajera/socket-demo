import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
// Import controllers when created
// import { getMessages, getChannels, createChannel } from '../controllers/chat.controller';

const router = Router();

router.use(authenticateToken);

// Placeholder routes - implement controllers
// router.get('/channels', getChannels);
// router.post('/channels', createChannel);
// router.get('/messages/:channelId', getMessages);

export default router;

