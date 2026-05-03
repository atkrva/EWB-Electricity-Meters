import User from '../models/user.model.js'
import {errorHandler} from '../utils/error.js'
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import nodemailer from 'nodemailer'
dotenv.config()

export const signup = async (req, res, next) => {
    const { fname, lname, email, password, admin_key } = req.body
    // there is no form to enter the admin_key through the frontend
    // therefore admin can only be created through an app like postman
    console.log("signup called with: ", email, password, fname, lname)
    if (!email || !password || !fname || !lname) {
        return next(errorHandler(400, 'Invalid input, required fields were not provided!'))
    }
    const hashedPwd = bcryptjs.hashSync(password, 10)
    const newUser = new User({isAdmin: false, fname, lname, email, password: hashedPwd})
    if (admin_key && admin_key === process.env.ADMIN_KEY) {
        newUser.isAdmin = true
    }

    try {
        await newUser.save()
        res.status(201).json({"message": "User created successfully!", "user": newUser})
        console.log("Success: ", newUser)
    } catch (error) {
        if (error.name === 'MongoServerError' && error.code === 11000) {
            console.log("Internal Database Failure", error)
            return next(errorHandler(400, 'Invalid input, a user with this email already exists!'))
            // realistically there could be other reasons that fall under this error, may have to change.
        }
        else {
            console.log("Failure: ", error)
            next(error)
        }
    }
}

export const signin = async (req, res, next) => {
    const { email, password } = req.body
    console.log("signin called with: ", email, password)
    try {
        const validUser = await User.findOne({email: email})
        if (!validUser) {
            return next(errorHandler(404, 'User not found!'))
            // todo change to Wrong credentials! on production
        }
        const validPwd = bcryptjs.compareSync(password, validUser.password)
        if (!validPwd) {
            return next(errorHandler(401, "Wrong credentials!"))
        }
        const { password: pwd, ...userInfo} = validUser._doc
        const token = jwt.sign({id: validUser._id, isAdmin: validUser.isAdmin}, process.env.JWT_SECRET)
        res.cookie('access_token', token, {httpOnly: true}).status(200).json(userInfo)
    } catch (error) {
        next(error)
    }
}

const generate_pwd = (length) => {
    let result = ''
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    const charactersLength = characters.length
    let counter = 0
    while (counter < length) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength))
      counter += 1
    }
    console.log('New password generated: ', result)
    return result
}

export const forgotpwd = async (req, res, next) => {
    const { email } = req.body
    console.log("Pwd reset request received with email: ", email)
    try {
        // check that an account exists under said email
        const validUser = await User.findOne({email: email})
        if (!validUser) { 
            return next(errorHandler(404, 'User not found!'))
        }
        
        // create email client
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USERNAME,
                pass: process.env.EMAIL_PWD
            }
        })
        
        //generate new password
        const new_pwd = generate_pwd(8)
        
        //populate the email contents
        const mailOptions = {
            from: process.env.EMAIL_USERNAME,
            to: email,
            subject: "Password Reset - EWB Electricity Meters",
            text: "The following is your new password: \n" + new_pwd + "\nPlease log in with the above password. It is advisable to change your password after logging in."
        }
        transporter.sendMail(mailOptions, async (error, info) => {
            if (error) {
              next(error)
            } else {
              console.log('Email sent: ' + info.response);
              res.status(200).json({mssg: "Email sent: ", info: info.response})
              // apply database password change:
              const hashedPwd = bcryptjs.hashSync(new_pwd, 10)
              console.log('Hashedpwd: ', hashedPwd)
              const user = await User.findOneAndUpdate({email: email}, {password: hashedPwd}, {new: true})
            }
        });
    } catch (error) {
        next(error)
    }
}

export const signout = async (req, res, next) => {
    try {
        res.clearCookie('access-token')
        res.status(200).json('User has been signed out')
    } catch (error) {
        next(error)
    }
}