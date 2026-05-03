import express from 'express'
import { signin, signup, forgotpwd, signout } from '../controllers/auth.controller.js'

const authRouter = express.Router()

authRouter.post('/sign-up', signup)
authRouter.post('/sign-in', signin)
authRouter.post('/forgot-pwd', forgotpwd)
authRouter.get('/sign-out', signout)

export default authRouter