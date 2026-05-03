import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    isAdmin: {
        type: Boolean,
        required: true,
        default: false
    },
    fname: {
        type: String,
        required: true
    },
    lname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    payment: {
        type: Number,
        required: false
    },
    cycleWeeks: {
        type: Number,
        required: false,
        default: 4
    },
    weekCounter: {
        type: Number,
        required: false,
        default: 1
    },
    electricalCapacity: {
        type: Number,
        required: false,
        default: -1
    },
    electricalRemainder: {
        type: Number,
        required: false,
        default: -1
    },
    usage_perweek: {
        type: Number,
        default: 0,
        required:false
        // may not need this field anymore, gets calculated whenever we need it anyways
    },
    appliances: {
        type: Array,
        required: false,
        default: []
    },
    usage_history: {
        type: Array,
        // actually, this is an array of dictionaries, but mongoose doesnt have dictionary types. The data for this looks like something below:
        // [{'timestamp': 1727049914, appliances: [
        //     {"name": "Washing Machine", "quantity": 1, "usage": 2, "powerConsumption": 20},
        //     {"name": "Microwave", "quantity": 1, "usage": 10, "powerConsumption": 30},
        //     {"name": "Fridge", "quantity": 3, "usage": 7, "powerConsumption": 2}
        // ]},
        // {'timestamp': 1727049921, appliances: [
        //     {"name": "Washing Machine", "quantity": 1, "usage": 2, "powerConsumption": 20},
        //     {"name": "Laptop", "quantity": 1, "usage": 10, "powerConsumption": 30},
        //     {"name": "Lights", "quantity": 3, "usage": 7, "powerConsumption": 2}
        // ]},
        // {'timestamp': 1727049925, appliances: []}]
        required: false,
        default: []
    }
}, {timestamps: true})

const User = mongoose.model('User', userSchema)

export default User;