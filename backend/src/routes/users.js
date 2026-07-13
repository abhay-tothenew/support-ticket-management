import { Router } from 'express';

import { asyncHandler } from '../middleware/asyncHandler.js';
import * as userService from '../services/userService.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const users = await userService.listUsers();
    res.json({ data: users });
  })
);

export default router;
