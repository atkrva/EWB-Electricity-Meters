import React, { useState } from 'react';

interface Appliance {
  name: string;
  powerConsumption: number;
}

interface AddApplianceDialogProps {
  onClose: () => void;
  onAdd: (newAppliance: Appliance) => void;
}

export default function AddApplianceDialog({ onClose, onAdd }: AddApplianceDialogProps) {
  const [name, setName] = useState('');
  const [powerConsumption, setPowerConsumption] = useState<number | ''>('');

  const handleAdd = () => {
    if (name && powerConsumption) {
      onAdd({ name, powerConsumption: Number(powerConsumption) });
      onClose();
    } else {
      alert("Please enter valid name and power consumption.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-80">
        <h2 className="text-xl font-bold mb-4">Add New Appliance</h2>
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
            onClick={handleAdd}
            className="bg-green-600 text-white font-bold py-1 px-4 rounded hover:bg-green-500 transition duration-300"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
