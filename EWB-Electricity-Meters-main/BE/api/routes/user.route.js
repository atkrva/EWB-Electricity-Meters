import express from 'express'
import { changePwd, deleteUser, updateAppliances, confirmAppliances, setDetails, getUserAppliances} from '../controllers/user.controller.js'
import { verifyToken } from '../utils/verifyUser.js'

const router = express.Router()

router.post('/change-password/:id', verifyToken, changePwd)
router.delete('/delete-user/:id', verifyToken, deleteUser)
router.post('/update-appliances/:id', verifyToken, updateAppliances)
router.post('/confirm-appliances/:id', verifyToken, confirmAppliances)
router.put('/set-details/:id', verifyToken, setDetails)
router.get('/get-appliances/:id', verifyToken, getUserAppliances)
// all routes should have the verifyToken middleware function, testing can be done with cookies through postman.

export default router