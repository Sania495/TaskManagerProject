import express from 'express';
import { getCurrentUser, loginUser, registerUser, updatePassword, updateProfile } from '../controllers/userController.js';

import authMiddleWare from '../middleware/auth.js';

const userRouter = express.Router();

//PUBLIC LINKS

userRouter.post('/register',registerUser);
userRouter.post('/Login', loginUser);


//PRIVATE LINKS protect also
userRouter.get('/me', authMiddleWare, getCurrentUser);
userRouter.put('/profile',authMiddleWare, updateProfile);
userRouter.put('/password',authMiddleWare, updatePassword);

export default userRouter;

