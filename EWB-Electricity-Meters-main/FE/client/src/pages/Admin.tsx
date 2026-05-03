import React, { useEffect, useState } from 'react';
import AddApplianceDialog from '../components/AddApplianceDialog';
import EditApplianceDialog from '../components/EditApplianceDialog';

interface Appliance {
  _id?: string;
  name: string;
  powerConsumption: number;
  image?: string;
  quantity?: number;
  usage?: number;
}

export default function Admin() {
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedAppliance, setSelectedAppliance] = useState<Appliance | null>(null);

  useEffect(() => {
    const fetchAllAppliances = async () => {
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
        setAppliances(data.apps || []);
      } catch (error) {
        console.error("Error fetching appliances:", error);
      }
    };

    fetchAllAppliances();
  }, []);

  const handleAddAppliance = (newAppliance: Appliance) => {
    setAppliances((prevAppliances) => [...prevAppliances, newAppliance]);
  };

  const handleEditAppliance = (appliance: Appliance) => {
    setSelectedAppliance(appliance);
    setIsEditModalOpen(true);
    console.log("isEditModalOpen: ", isEditModalOpen);
  };
  
  

  const handleSaveEditAppliance = (updatedAppliance: Appliance) => {
    setAppliances((prevAppliances) =>
      prevAppliances.map((appliance) =>
        appliance._id === updatedAppliance._id ? updatedAppliance : appliance
      )
    );
  };

  const handleDeleteAppliance = async (appliance_id: string) => {
      setAppliances((prevAppliances) =>
        prevAppliances.filter((appliance) => appliance._id !== appliance_id)
      );
  };

  const handleSave = async () => {
    try {
      const response = await fetch('/api/admin/update-appliances', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newAppliances: appliances }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
      } else {
        alert(`Failed to save appliances: ${data.message}`);
      }
    } catch (error) {
      console.error("Error saving appliances:", error);
      alert("An error occurred while saving appliances.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-green-600 mb-6 text-left">Admin Page</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-4 text-left">Available Appliances</h2>
        
        {appliances.length > 0 ? (
          <ul className="space-y-4">
            {appliances.map((appliance) => (
              <li key={appliance._id} className="border-b pb-2 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{appliance.name}</p>
                  <p>Power Consumption: {appliance.powerConsumption} kWh</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditAppliance(appliance)}
                    className="bg-gray-500 text-white font-bold py-1 px-3 rounded hover:bg-gray-400 transition duration-300"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAppliance(appliance._id!)}
                    className="bg-red-600 text-white font-bold py-1 px-3 rounded hover:bg-red-500 transition duration-300"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>No appliances available at the moment.</p>
        )}

        {/* Add Appliance Button */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="mt-4 bg-green-600 text-white font-bold py-1 px-4 rounded hover:bg-green-500 transition duration-300"
        >
          +
        </button>

        {/* Save Button */}

      </div>
      <div>
      <button
          onClick={handleSave}
          className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-500 transition duration-300"
        >
          Save
        </button>
      </div>

      {/* Add Appliance Modal */}
      {isAddModalOpen && (
        <AddApplianceDialog
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddAppliance}
        />
      )}

      {/* Edit Appliance Modal */}
      {isEditModalOpen && selectedAppliance && (
        <EditApplianceDialog
          appliance={selectedAppliance}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedAppliance(null);
          }}
          onSave={handleSaveEditAppliance}
        />
      )}
    </div>
  );
}
