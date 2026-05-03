import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

interface Appliance {
    name: string;
    powerConsumption: number;
    image?: string;
    quantity?: number;
    usage?: number;
}

export default function Appliance() {
    const navigate = useNavigate();
    const currentUser = useSelector((state: any) => state.user.currentUser);

    const [homeAppliances, setHomeAppliances] = useState<Appliance[]>([]);
    const [addAppliances, setAddAppliances] = useState<Appliance[]>([]);

    useEffect(() => {
        const fetchAddAppliances = async () => {
            try {
                const response = await fetch('/api/appliance/get', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                setAddAppliances(data.apps);
            } catch (error) {
                console.error("Error fetching appliances:", error);
            }
        };

        fetchAddAppliances();

        const fetchUserAppliances = async () => {
            try {
                if (!currentUser || !currentUser._id) {
                    throw new Error("Current user ID is not available.");
                }

                const response = await fetch(`/api/user/get-appliances/${currentUser._id}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                setHomeAppliances(data.appliances);
            } catch (error) {
                console.error("Error fetching user appliances:", error);
            }
        };

        fetchUserAppliances();
    }, [currentUser]);

    const addToHomeAppliances = (appliance: Appliance) => {
        const newAppliance = {
            name: appliance.name,
            powerConsumption: appliance.powerConsumption,
            quantity: 1,
            usage: 1,
        };
        setHomeAppliances([...homeAppliances, newAppliance]);
    };

    const handleInputChange = (index: number, field: string, value: number) => {
        const updatedAppliances = [...homeAppliances];
        updatedAppliances[index] = {
            ...updatedAppliances[index],
            [field]: value,
        };
        setHomeAppliances(updatedAppliances);
    };

    const removeFromHomeAppliances = (appliance: Appliance) => {
        const index = homeAppliances.findIndex((homeAppliance) => homeAppliance.name === appliance.name);

        if (index !== -1) {
            const updatedHomeAppliances = [...homeAppliances];
            updatedHomeAppliances.splice(index, 1);
            setHomeAppliances(updatedHomeAppliances);
        }
    };

    const saveHomeAppliances = async () => {
        try {
            if (!currentUser || !currentUser._id) {
                throw new Error("Current user ID is not available.");
            }

            const response = await fetch(`/api/user/update-appliances/${currentUser._id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ appliances: homeAppliances }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("Home appliances updated:", data);
            window.alert("Appliances saved successfully!");
        } catch (error) {
            console.error("Error updating home appliances:", error);
            window.alert("Failed to save appliances. Please try again.");
        }
    };

    return (
        <div className="edit-appliances-container grid grid-cols-2 gap-4 p-4">
            <div className="home-appliances border p-4">
                <h2 className="text-xl font-bold mb-4">My Home Appliances:</h2>
                {homeAppliances.length > 0 ? (
                    homeAppliances.map((appliance, index) => (
                        <div key={index} className="appliance-item border mb-2 p-4 flex justify-between items-center">
                            <img src={appliance.image} alt={appliance.name} className="w-12 h-12" />
                            <div className="appliance-info flex-grow ml-4">
                                <h3>{appliance.name}</h3>
                                <p>Average Electricity Use: {appliance.powerConsumption} kWh</p>

                                <div>
                                    <label>Usage per week (hours): </label>
                                    <input
                                        type="number"
                                        value={appliance.usage || 1}
                                        onChange={(e) => handleInputChange(index, 'usage', Number(e.target.value))}
                                        className="ml-2 border rounded p-1"
                                    />
                                </div>
                                <div>
                                    <label>Quantity: </label>
                                    <input
                                        type="number"
                                        value={appliance.quantity || 1}
                                        onChange={(e) => handleInputChange(index, 'quantity', Number(e.target.value))}
                                        className="ml-2 border rounded p-1"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => removeFromHomeAppliances(appliance)}
                                className="ml-4 bg-red-600 text-white font-semibold py-1 px-3 rounded hover:bg-red-500 transition duration-300"
                            >
                                -
                            </button>
                        </div>
                    ))
                ) : (
                    <p>No appliances found in your home.</p>
                )}
            </div>

            <div className="add-appliances border p-4 col-start-2">
                <h2 className="text-xl font-bold mb-4">All Appliances:</h2>
                {addAppliances.map((appliance, index) => (
                    <div key={index} className="appliance-item border mb-2 p-4 flex justify-between items-center">
                        <img src={appliance.image} alt={appliance.name} className="w-12 h-12" />
                        <div className="appliance-info flex-grow ml-4">
                            <h3>{appliance.name}</h3>
                            <p>Average Electricity Use: {appliance.powerConsumption}</p>
                        </div>

                        <button
                            onClick={() => addToHomeAppliances(appliance)}
                            className="ml-4 bg-green-600 text-white font-semibold py-1 px-3 rounded hover:bg-green-500 transition duration-300"
                        >
                            +
                        </button>
                    </div>
                ))}
            </div>

            <button
                onClick={saveHomeAppliances}
                className="save-btn w-full bg-green-600 text-white font-bold py-2 rounded-lg hover:bg-green-500 transition duration-300 mt-4 col-span-2"
            >
                Save Changes
            </button>

            <button
                onClick={() => navigate('/Homepage')}
                className="back-btn w-full bg-gray-600 text-white font-bold py-2 rounded-lg hover:bg-gray-500 transition duration-300 mt-4 col-span-2"
            >
                Back to Homepage
            </button>
        </div>
    );
}
