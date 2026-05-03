import React from 'react';

interface ApplianceProps {
    name: string;
    powerConsumption: number;
    quantity: number;
    usage: number;
    image: string; // New prop for the image URL
}

const Appliance: React.FC<ApplianceProps> = ({ name, powerConsumption, quantity, usage, image }) => {
    const totalUsage = powerConsumption * quantity * usage;

    const maxUsage = 25000; // Defines what a "full" bucket is 
    const fillLevel = Math.min((totalUsage / maxUsage) * 100, 100); // Ensure it doesn't exceed 100% 

    return (
        <div className="flex items-center mb-4 p-4 border-b border-gray-300">
            <img src={image} alt={name} className="w-16 h-16 rounded-full mr-4" />
            <div className="flex-grow">
                <h3 className="text-xl font-semibold">{name}</h3>
                <p>Power Consumption: {powerConsumption} watts</p>
                <p>Usage: {usage} hours/week</p>
                <p className="font-bold">Total Usage: {totalUsage} watt-hours/week</p>
            </div>

            {/* Quantity Display */}
            <div className="flex flex-col items-center mr-4">
                <div className="bg-gray-200 border border-gray-400 rounded-lg w-10 h-10 flex items-center justify-center">
                    <span className="text-lg font-bold">{quantity}</span>
                </div>
                <span className="text-sm">Quantity</span>
            </div>

            {/* Bucket */}
            <div className="relative w-16 h-14 mt-2"> {/* Use this div to make bucket taller or shorter. Polygon defines bucket shape */}
            <div className="bg-gray-200 border border-gray-400 rounded-lg h-full w-full relative overflow-hidden" style={{ clipPath:  'polygon(0 0, 100% 0, 80% 100%, 20% 100%)' }}>
                <div 
                    className="absolute bottom-0 left-0 right-0 bg-blue-500"
                    style={{ height: `${fillLevel}%`, width: '100%', transition: 'height 0.3s ease' }}
                />
                </div>
            </div>
        </div>
    );
};

export default Appliance;
