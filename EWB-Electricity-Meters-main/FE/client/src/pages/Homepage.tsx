import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Appliance from '../components/Appliance';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

const Homepage: React.FC = () => {
    const navigate = useNavigate();
    const currentUser = useSelector((state: any) => state.user.currentUser);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [homeAppliances, setHomeAppliances] = useState<any[]>([]); // State for appliances

    const accountInfo = {
        username: currentUser.fname,
        email: currentUser.email,
        profilePicture: 'https://via.placeholder.com/60',
    };

    const handleAddAppliances = () => {
        navigate('/Appliance');
    };

    const calculateTopAppliance = () => {
        if (!homeAppliances || homeAppliances.length === 0) return null;

        return homeAppliances.reduce((topAppliance: { usage: number; powerConsumption: number; } | null, appliance: { usage: number; powerConsumption: number; }) => {
            const totalUsage = appliance.usage * appliance.powerConsumption;
            return (topAppliance === null || totalUsage > (topAppliance.usage * topAppliance.powerConsumption)) ? appliance : topAppliance;
        }, null);
    };

    const calculateTotalUsage = () => {
        if (!homeAppliances || homeAppliances.length === 0) return 0;

        return homeAppliances.reduce((total: number, appliance: { usage: number; powerConsumption: number; quantity: number }) => {
            const energyUsage = appliance.usage * appliance.powerConsumption * appliance.quantity;
            return total + energyUsage;
        }, 0);
    };

    const topAppliance = calculateTopAppliance();
    const totalUsage = calculateTotalUsage();
    const electricalRemainder = currentUser.electricalRemainder;
    const usagePerWeek = currentUser.electricalCapacity;

    const usedPercentage = usagePerWeek > 0 ? ((usagePerWeek - electricalRemainder) / usagePerWeek) * 100 : 0;
    const remainingPercentage = 100 - usedPercentage;

    const handleConfirmUsage = () => {
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const confirmUsage = async () => {
        try {
            const res = await fetch(`/api/user/confirm-appliances/${currentUser._id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    appliances: homeAppliances,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                alert(data.message || 'Failed to confirm usage.');
                return;
            }

            alert('Usage confirmed successfully!');
            closeModal(); // Close the modal after confirming
        } catch (error) {
            console.error('An error occurred while confirming usage:', error);
            alert('An error occurred. Please try again.');
        }
    };

    // Fetch user appliances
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

    useEffect(() => {
        fetchUserAppliances();
    }, [currentUser]);

    return (
        <div className="flex min-h-screen bg-gray-100"> 
            <Sidebar accountInfo={accountInfo} />
            <main className="flex flex-grow p-5">
                <section className="flex-1 p-4 border-r border-gray-200">
                    <div className="p-8 mb-6 rounded-lg shadow-lg bg-white"> 
                        <h2 className="text-3xl font-bold mb-6">My Pre-paid Electricity Plan</h2>
                        <h3 className="text-2xl my-4">Electrical Consumption</h3>
                        <div className="text-3xl font-bold text-green-600 my-4">
                            {usedPercentage.toFixed(0)}% used - {remainingPercentage.toFixed(0)}% left
                        </div>
                        <div className="h-6 w-full bg-gray-300 rounded-full overflow-hidden mb-4">
                            <div className="h-full bg-green-600" style={{ width: `${usedPercentage}%` }} />
                        </div>
                        <p className="text-xl my-3">You are on week {currentUser.weekCounter} out of {currentUser.cycleWeeks} in your cycle</p>
                        <p className="text-4xl font-bold text-green-600 mb-6">{currentUser.cycleWeeks - currentUser.weekCounter} Week(s) left</p>
                    </div>

                    <div className="p-6 rounded-lg shadow-lg bg-white mb-6">
                        <h2 className="text-3xl font-bold mb-4">Top Appliance</h2>
                        {topAppliance ? (
                            <Appliance
                                name={topAppliance.name}
                                powerConsumption={topAppliance.powerConsumption}
                                quantity={topAppliance.quantity}
                                usage={topAppliance.usage}
                                image={''}
                            />
                        ) : (
                            <p>No appliances found.</p>
                        )}
                    </div>

                    <div className="p-6 rounded-lg shadow-lg bg-white mb-6">
                        <h2 className="text-3xl font-bold mb-4">Predicted Energy Usage This Week</h2>
                        <p className="text-xl font-bold">{totalUsage} kWh</p>
                        <button
                            type="button"
                            className="mt-4 w-full bg-green-600 text-white font-bold py-2 text-lg rounded-lg hover:bg-green-500 transition duration-300"
                            onClick={handleConfirmUsage}
                        >
                            Confirm Usage
                        </button>
                    </div>
                </section>

                <section className="flex-1 p-4">
                    <div className="p-6 rounded-lg shadow-lg bg-white flex flex-col justify-between h-full">
                        <h2 className="text-3xl font-bold">Appliances in my Home</h2>
                        <ul className="mt-4">
                            {homeAppliances.map((appliance, index) => (
                                <li key={index}>
                                    <Appliance
                                        name={appliance.name}
                                        powerConsumption={appliance.powerConsumption}
                                        quantity={appliance.quantity}
                                        usage={appliance.usage}
                                        image={''}
                                    />
                                </li>
                            ))}
                        </ul>
                        <button
                            type="button"
                            className="mt-auto w-full bg-green-600 text-white font-bold py-2 text-lg rounded-lg hover:bg-green-500 transition duration-300"
                            onClick={handleAddAppliances}
                        >
                            Add or Remove Appliances
                        </button>
                    </div>
                </section>
            </main>

            {/* Modal for Confirming Usage */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg">
                        <h2 className="text-2xl font-bold mb-4">We suspect you used:</h2>
                        <p className="text-lg">{totalUsage} kWh this week</p>
                        <p className="text-lg">Remaining Electricity: {electricalRemainder} kWh</p>

                        <h3 className="text-xl font-semibold mt-4">Appliance Usage:</h3>
                        <ul className="mt-2">
                            {homeAppliances.map((appliance, index) => (
                                <li key={index} className="flex justify-between my-1">
                                    <span>{appliance.name}</span>
                                    <span>{appliance.usage} hours/week</span>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-4 flex justify-between">
                            <button
                                type="button"
                                className="bg-green-600 text-white font-bold py-2 px-4 rounded hover:bg-green-500 transition duration-300"
                                onClick={confirmUsage}
                            >
                                This looks correct
                            </button>
                            <button
                                type="button"
                                className="bg-red-600 text-white font-bold py-2 px-4 rounded hover:bg-red-500 transition duration-300"
                                onClick={closeModal}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Homepage;
