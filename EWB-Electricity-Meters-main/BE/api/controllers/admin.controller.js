import { errorHandler } from "../utils/error.js"
import Appliance from '../models/appliance.model.js'

export const addAppliances = async (req, res, next) => {
    // check if user isAdmin
    if (!req.user.isAdmin) {
        return next(errorHandler(403, "You do not have permissions for this request!"))
    }
    const { appliances } = req.body // should be an array of objects
    console.log("add Appliances called with: ", appliances)
    if (!appliances) {
        return next(errorHandler(400, "Invalid input, no appliances were provided!"))
    }
    let failed = []
    for (const appliance of appliances) {
        const name = appliance.name
        const powerConsumption = appliance.powerConsumption
        if (!name || !powerConsumption) {
            failed.push("Failed saving new app, appliance was not given a name/powerConsumption: ", appliance)
            continue
        }
        const newApp = new Appliance({name, powerConsumption})
        try {
            await newApp.save()
        } catch (error) {
            if (error.name === 'MongoServerError' && error.code === 11000) {
                failed.push("Failed saving new app, appliance with name already exists: " + name)
            } else {
                failed.push("Failed saving new app: "+ name)
            }
        }
    }
    if (failed.length === 0) {
        res.status(201).json({"message": "All appliances added successfully!"})
    } else {
        res.status(207).json({"message": "Failed to save some appliances", "Failed": failed})
    }
}

export const deleteAppliance = async (req, res, next) => {
    console.log("delete Appliance called with id: ", req.params.id)
    if (!req.user) {
        console.log(req.user)
        return next(errorHandler(403, "You must be signed in for this request!"))
    }
    if (!req.user.isAdmin) {
        console.log(req.user)
        return next(errorHandler(403, "You do not have permissions for this request!"))
    }
    if (!req.params.id) {
        return next(errorHandler(400, "Invalid input, no id of appliance was provided!"))
    }
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        // when using .findById, before the request is even sent to the database,
        // it checks if the id is in the valid format. If not, it throws a CastError.
        return next(errorHandler(400, "User ID has incorrect format (CastError)"))
    }
    try {
        const app = await Appliance.findByIdAndDelete(req.params.id)
        if (app) {
            res.status(200).json({mssg: "Appliance deleted", app})
        } else {
            return next(errorHandler(404, "No appliance found with id: " + req.params.id))
        }
    } catch (error) {
        next(error)
    }
}

export const editAppliance = async (req, res, next) => {
    console.log("delete Appliance called with id: ", req.params.id)
    const { name, powerConsumption } = req.body
    if (!req.user) {
        console.log(req.user)
        return next(errorHandler(403, "You must be signed in for this request!"))
    }
    if (!req.user.isAdmin) {
        console.log(req.user)
        return next(errorHandler(403, "You do not have permissions for this request!"))
    }
    if (!req.params.id) {
        return next(errorHandler(400, "Invalid input, no id of appliance was provided!"))
    }
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        // when using .findById, before the request is even sent to the database,
        // it checks if the id is in the valid format. If not, it throws a CastError.
        return next(errorHandler(400, "User ID has incorrect format (CastError)"))
    }
    try {
        const app = await Appliance.findByIdAndUpdate(req.params.id, {
            name: name, powerConsumption: powerConsumption
        }, {new: true})
        if (app) {
            res.status(200).json({mssg: "Appliance updated: ", app})
        } else {
            return next(errorHandler(404, "No appliance found with id: " + req.params.id))
        }
    } catch (error) {
        if (error.name === 'MongoServerError' && error.code === 11000) {
            return next(errorHandler(400, "Failed saving new app, appliance with name already exists: " + name))
        }
        next(error)
    }
}

export const updateAppliances = async (req, res, next) => {
    if (!req.user) {
        console.log(req.user)
        return next(errorHandler(403, "You must be signed in for this request!"))
    }
    if (!req.user.isAdmin) {
        console.log(req.user)
        return next(errorHandler(403, "You do not have permissions for this request!"))
    }
    const newAppliancesArray = req.body.newAppliances
    var failed = []
    try {
        const oldAppliancesArray = await Appliance.find({})
        // creating hashmaps/dictionaries/objects for efficiency
        var newAppliances = {}
        var oldAppliances = {}
        for (const appliance of newAppliancesArray) {
            newAppliances[appliance.name] = appliance
        }
        for (const appliance of oldAppliancesArray) {
            oldAppliances[appliance.name] = appliance
        }

        for (const appliance of newAppliancesArray) {
            const name = appliance.name
            const powerConsumption = appliance.powerConsumption
            if (!name || !powerConsumption) {
                failed.push("Failure, new appliance was not given a name/powerConsumption: " + JSON.stringify(appliance))
                continue
            }
            const old = oldAppliances[name]
            if (!old) {
                // appliance from new list not found in old list, add new appliance
                console.log("New appliance creation: ", name)
                const newApp = new Appliance({name, powerConsumption})
                try {
                    await newApp.save()
                } catch (error) {
                    if (error.name === 'MongoServerError' && error.code === 11000) {
                        failed.push("Failed saving new app, appliance with name already exists in the new list: " + name)
                    } else {
                        failed.push("Failed saving new app: "+ name)
                    }
                }
                continue
            }
            // need to remove _id and __v property of old appliance before comparison
            const {_id, __v, ...compareOld} = old._doc
            if (JSON.stringify(compareOld) !== JSON.stringify(appliance)) {
                // new appliance doesn't perfectly match old appliance, edit appliance
                console.log("Appliance update: ", name)
                try {
                    const app = await Appliance.findByIdAndUpdate(old._id, {
                        name: name, powerConsumption: powerConsumption
                    }, {new: true})
                } catch (error) {
                    if (error.name === 'MongoServerError' && error.code === 11000) {
                        failed.push("Failed update app, appliance with name already exists: " + name)
                    }
                    else {
                        failed.push("Failed to update app due to internal server error: " + name)
                    }
                }
            }
        }
        for (const appliance of oldAppliancesArray) {
            const newA = newAppliances[appliance.name]
            if (!newA) {
                // old appliance not found in new appliance list, delete appliance
                console.log("Appliance deletion: ", appliance.name)
                try {
                    const app = await Appliance.findByIdAndDelete(appliance._id)
                    if (!app) {
                        failed.push("Deleting appliance failed, could not find appliance: ", appliance.name)
                    }
                } catch (error) {
                    failed.push("Deleting appliance failed due to internal server error: ", appliance.name)
                }
            }
        }
    } catch (error) {
        if (error.name === 'MongoServerError') {
            console.log("Internal Database Failure", error)
            return next(errorHandler(400, 'Invalid input, MongoServerError!'))
        }
        else {
            console.log("Failure to fetch appliances: ", error)
            next(error)
        }
    }
    if (failed.length === 0) {
        res.status(201).json({"message": "0 Failures: Appliance list updated successfully!"})
    } else {
        res.status(207).json({"message": failed.length + " Failures: Some appliances failed to update!", "Failed": failed})
    }
}