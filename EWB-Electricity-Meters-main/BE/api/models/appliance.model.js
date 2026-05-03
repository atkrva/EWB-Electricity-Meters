import mongoose from 'mongoose'

const applianceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    powerConsumption: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: false
    }
})

const Appliance = mongoose.model('Appliance', applianceSchema)

export default Appliance