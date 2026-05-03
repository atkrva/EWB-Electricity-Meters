import bcryptjs from 'bcryptjs'
import { errorHandler } from "../utils/error.js"
import User from '../models/user.model.js'
import nodemailer from 'nodemailer'

export const changePwd = async (req, res, next) => {
    console.log("Change pwd called, user obj: ", req.user)
    if (req.user.id !== req.params.id) {
        return next(errorHandler(401, "You can only update your own account"))
    }
    try {
        const hashedPwd = bcryptjs.hashSync(req.body.password, 10)
        const updatedUser = await User.findByIdAndUpdate(req.params.id, {password: hashedPwd}, {new: true})

        const {password, ...rest} = updatedUser._doc

        res.status(200).json(rest)
    } catch (error) {
        next(error)
    }
}

export const deleteUser = async (req, res, next) => {
    if (req.user.id !== req.params.id) {
        return next(errorHandler(401, "You can only update your own account"))
    }
    if (!req.user.id.match(/^[0-9a-fA-F]{24}$/)) {
        // when using .findById, before the request is even sent to the database,
        // it checks if the id is in the valid format. If not, it throws a CastError.
        return next(errorHandler(400, "User ID has incorrect format (CastError)"))
    }
    try {
        console.log('User ID for deletion:', req.user.id);
        const user = await User.findByIdAndDelete(req.user.id)
        const {password, ...rest} = user._doc

        res.status(200).json({mssg: "Account deleted:", rest})
    } catch (error) {
        next(error)
    }
}

export const setDetails = async (req, res, next) => {
    if (req.user.id !== req.params.id) {
        return next(errorHandler(401, "You can only update your own account"))
    }
    try {
        const { payment, cycleWeeks } = req.body
        if (!payment || !cycleWeeks) {
            return next(errorHandler(400, "User details were not provided for updating"))
        }
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            // when using .findById, before the request is even sent to the database,
            // it checks if the id is in the valid format. If not, it throws a CastError.
            return next(errorHandler(400, "User ID has incorrect format (CastError)"))
        }
        if (cycleWeeks < 1) {
            return next(errorHandler(400, "Cycle's weeks (how many weeks in a cycle) must be greater than 0!"))
        }
        const electricalCapacity = (payment-7*cycleWeeks)*4
        // $1 per day, 4kwh per dollar.

        const user = await User.findById(req.params.id)
        if (!user) {
            return next(errorHandler(404, "User not found!"))
        }
        var remainder
        if (user.electricalRemainder === -1) {
            remainder = electricalCapacity
        }
        else {
            remainder = user.electricalRemainder
        }
        const updatedUser = await User.findByIdAndUpdate(req.params.id, {
            payment: payment,
            electricalCapacity: electricalCapacity, electricalRemainder: remainder,
            cycleWeeks: cycleWeeks
        }, {new: true})

        const {password, ...rest} = updatedUser._doc
        if (updatedUser) {
            res.status(200).json({mssg: "Update successful", rest})
        } else {
            return next(errorHandler(500, "Update failed."))
            // shouldn't be 404, as the user should already be logged in.
        }
    } catch (error) {
        next(error)
    }
}

export const updateAppliances = async (req, res, next) => {
    if (req.user.id !== req.params.id) {
        return next(errorHandler(401, "You can only update your own account"))
    }
    try {
        const appliances = req.body.appliances
        if (!appliances) {
            return next(errorHandler(400, "Appliances were not provided for updating"))
        }
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            // when using .findById, before the request is even sent to the database,
            // it checks if the id is in the valid format. If not, it throws a CastError.
            return next(errorHandler(400, "User ID has incorrect format (CastError)"))
        }

        const user = await User.findById(req.params.id)
        if (!user) {
            return next(errorHandler(404, "User not found!"))
        }
        
        let usage_perweek = 0
        for (const appliance of appliances) {
            usage_perweek += appliance.powerConsumption*appliance.quantity*appliance.usage
        }
        // maybe add value checking here to see if it's negative, or do that in the frontend.

        console.log("Usage per week: ", usage_perweek)
        const updatedUser = await User.findByIdAndUpdate(req.params.id, {
            appliances: appliances, usage_perweek: usage_perweek
        }, {new: true})
        

        const {password, ...rest} = updatedUser._doc
        if (updatedUser) {
            res.status(200).json({mssg: "Update successful", rest})
        } else {
            return next(errorHandler(500, "Update failed."))
            // shouldn't be 404, as the user should already be logged in.
        }
    } catch (error) {
        console.log("Catch error: ", error)
        next(error)
    }
}

export const confirmAppliances = async (req, res, next) => {
    if (req.user.id !== req.params.id) {
        return next(errorHandler(401, "You can only update your own account"))
    }
    try {
        const appliances = req.body.appliances
        if (!appliances) {
            return next(errorHandler(400, "Appliances were not provided for updating"))
        }
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            // when using .findById, before the request is even sent to the database,
            // it checks if the id is in the valid format. If not, it throws a CastError.
            return next(errorHandler(400, "User ID has incorrect format (CastError)"))
        }

        const user = await User.findById(req.params.id)
        if (!user) {
            return next(errorHandler(404, "User not found!"))
        }
        if (!user.electricalCapacity) {
            return next(errorHandler(400, "User has yet to enter their billing amount!"))
        }
        if (JSON.stringify(appliances) !== JSON.stringify(user.appliances)) {
            return next(errorHandler(400, "Provided appliances were different from saved appliances!"))
        }
        const prev_appliances = user.usage_history
        prev_appliances.push({time: new Date().toISOString(), appliances: appliances})
        let usage_perweek = 0
        for (const appliance of appliances) {
            usage_perweek += appliance.powerConsumption*appliance.quantity*appliance.usage
        }
        // maybe add value checking here to see if it's negative, or do that in the frontend.
        var remaining = user.electricalRemainder - usage_perweek
        var weekCounter = user.weekCounter + 1
        if (weekCounter > user.cycleWeeks) {
            weekCounter = 1
            remaining = user.electricalCapacity
        }

        const updatedUser = await User.findByIdAndUpdate(req.params.id, {
            usage_history: prev_appliances, usage_perweek: 0, electricalRemainder: remaining,
            weekCounter: weekCounter
            // todo should we reset the appliances? it does make it clear that it was confirmed, and we can grab for users to use again from usage_history
        }, {new: true})

        const {password, ...rest} = updatedUser._doc
        if (updatedUser) {
            res.status(200).json({mssg: "Confirm successful", rest})
        } else {
            return next(errorHandler(500, "Confirm failed."))
            // shouldn't be 404, as the user should already be logged in.
        }

        // notification emails
        console.log("Remainder: ", updatedUser.electricalRemainder)
        console.log("Total: ", updatedUser.electricalCapacity)
        console.log("Threshhold: ", updatedUser.electricalCapacity * 0.5)
        if (remaining < updatedUser.electricalCapacity * 0.5) {
            console.log("Remaining capcity less than 50%, attempting to send email")
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USERNAME,
                    pass: process.env.EMAIL_PWD
                }
            })
            if (remaining < updatedUser.electricalCapacity * 0.2) {
                var mailOptions = {
                    from: process.env.EMAIL_USERNAME,
                    to: updatedUser.email,
                    subject: "Critical Usage Warning - EWB Electricity Meters",
                    text: "Dear " + updatedUser.fname + ",\nYou have used more than 80% of your total electrical capacity. Please make sure this was intended, or change your usage accordingly." + 
                    "\n" + updatedUser.electricalRemainder + "(KWh) remaining of " + updatedUser.electricalCapacity + "(KWh)\n\n EWB Electricity Meters"
                }
            } else {
                var mailOptions = {
                    from: process.env.EMAIL_USERNAME,
                    to: updatedUser.email,
                    subject: "Usage Warning - EWB Electricity Meters",
                    text: "Dear " + updatedUser.fname + ",\nYou have used more than 50% of your total electrical capacity. Please make sure this was intended, or change your usage accordingly." + 
                    "\n" + updatedUser.electricalRemainder + "(KWh) remaining of " + updatedUser.electricalCapacity + "(KWh)\n\n EWB Electricity Meters"
                }
            }
            transporter.sendMail(mailOptions, async (error, info) => {
                if (error) {
                    console.log(error)
                } else {
                    console.log('Email sent: ' + info.response);
                }
            });
        }
    } catch (error) {
        console.log("Catch error: ", error)
        return next(error)
    }
}

// this should be available in redux?
export const getUserAppliances = async (req, res, next) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return next(errorHandler(400, "User ID has incorrect format (CastError)"));
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return next(errorHandler(404, "User not found!"));
        }

        res.status(200).json({ appliances: user.appliances });
    } catch (error) {
        console.log("Error fetching appliances: ", error);
        next(error);
    }
};