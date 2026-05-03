import { errorHandler } from "../utils/error.js"
import Appliance from '../models/appliance.model.js'

// Depreciated, use admin's addAppliances instead.
// export const simple_setup = async (req, res, next) => {
//     const { name, powerConsumption } = req.body
//     console.log("simple_setup called with: ", name, powerConsumption)
//     if (!name || !powerConsumption) {
//         return next(errorHandler(400, 'Invalid input, required fields were not provided!'))
//     }
//     const newApp = new Appliance({name, powerConsumption})

//     try {
//         await newApp.save()
//         res.status(201).json({"message": "Appliance created successfully!", "app": newApp})
//         console.log("Success: ", newApp)
//     } catch (error) {
//         if (error.name === 'MongoServerError') {
//             console.log("Internal Database Failure", error)
//             return next(errorHandler(400, 'Invalid input, somehow this appliance already exists'))
//             // realistically there could be other reasons that fall under this error, may have to change.
//         }
//         else {
//             console.log("Failure: ", error)
//             next(error)
//         }
//     }
// }

export const get_appliances = async (req, res, next) => {
    try {
        const appliances = await Appliance.find({})
        res.status(201).json({"message": "Appliance fetched successfully!", "apps": appliances})
        console.log("Success: ", appliances)
    } catch (error) {
        if (error.name === 'MongoServerError') {
            console.log("Internal Database Failure", error)
            return next(errorHandler(400, 'Invalid input, mongoServerError!'))
            // realistically there could be other reasons that fall under this error, may have to change.
        }
        else {
            console.log("Failure: ", error)
            next(error)
        }
    }
}