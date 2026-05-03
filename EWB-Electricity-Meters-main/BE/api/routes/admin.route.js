import express from 'express'
import { addAppliances, deleteAppliance, editAppliance, updateAppliances } from '../controllers/admin.controller.js'
import { verifyToken } from '../utils/verifyUser.js'

const adminRouter = express.Router()

adminRouter.post('/add-appliances', verifyToken, addAppliances)
adminRouter.post('/delete-appliance/:id', verifyToken, deleteAppliance)
adminRouter.post('/edit-appliance/:id', verifyToken, editAppliance)
adminRouter.post('/update-appliances', verifyToken, updateAppliances)
// all routes should have the verifyToken middleware function, testing can be done with cookies through postman.

export default adminRouter