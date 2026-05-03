import express from 'express'
import mongoose from 'mongoose'
import dotenv from'dotenv'
import authRouter from './routes/auth.route.js'
import userRouter from './routes/user.route.js'
import adminRouter from './routes/admin.route.js'
import appRouter from './routes/appliance.route.js'
import cookieParser from 'cookie-parser'
dotenv.config()

mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log("Database connected.")
}).catch((err) => {
    console.log(err)
})

const app = express()
app.use(express.json())

app.use(cookieParser())

app.listen(process.env.PORT, () => {
    console.log("Server is running on port:", process.env.PORT)
})

app.use('/api/auth', authRouter)
app.use('/api/user', userRouter)
app.use('/api/admin', adminRouter)
app.use('/api/appliance', appRouter)

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error'
    return res.status(statusCode).json({
        success: false,
        statusCode,
        message
    })
})