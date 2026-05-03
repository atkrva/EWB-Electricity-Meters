import express from 'express'
import { get_appliances } from '../controllers/appliance.controller.js'

const appRouter = express.Router()

// appRouter.post('/setup', simple_setup)
// depreciated, use admin's addAppliances instead.
appRouter.post('/get', get_appliances)

export default appRouter