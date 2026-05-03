import React, { useState, useEffect } from 'react';

interface Appliance {
  _id?: string;
  name: string;
  powerConsumption: number;
}

interface EditApplianceDialogProps {
  appliance: Appliance;
  onClose: () => void;
  onSave: (updatedAppliance: Appliance) => void;
}

export default function EditApplianceDialog({ appliance, onClose, onSave }: EditApplianceDialogProps) {
  const [name, setName] = useState(appliance.name);
  const [powerConsumption, setPowerConsumption] = useState<number | ''>(appliance.powerConsumption);

  useEffect(() => {
    setName(appliance.name);
    setPowerConsumption(appliance.powerConsumption);
    console.log("EditApplianceDialog rendered with:", appliance); // 调试输出
  }, [appliance]);

  const handleSave = () => {
    if (name && powerConsumption) {
      onSave({ ...appliance, name, powerConsumption: Number(powerConsumption) });
      onClose();
    } else {
      alert("Please ensure both fields are filled out correctly.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-80">
        <h2 className="text-xl font-bold mb-4">Edit Appliance</h2>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 rounded w-full mb-2"
        />
        <input
          type="number"
          placeholder="Power Consumption (kWh)"
          value={powerConsumption}
          onChange={(e) => setPowerConsumption(e.target.value ? Number(e.target.value) : '')}
          className="border p-2 rounded w-full mb-2"
        />
        <div className="flex justify-end space-x-2 mt-4">
          <button
            onClick={onClose}
            className="bg-gray-500 text-white font-bold py-1 px-4 rounded hover:bg-gray-400 transition duration-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="bg-green-600 text-white font-bold py-1 px-4 rounded hover:bg-green-500 transition duration-300"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
