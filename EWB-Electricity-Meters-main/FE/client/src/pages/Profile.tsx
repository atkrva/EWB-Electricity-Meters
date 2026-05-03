import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from "../redux/user/userSlice.ts";
import DeleteAccountDialog from '../components/DeleteAccountDialog';

export default function Profile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const currentUser = useSelector((state: any) => state.user.currentUser);

  // State for updating cycleWeeks and payment
  const [cycleWeeks, setCycleWeeks] = useState(currentUser?.cycleWeeks || 1);
  const [payment, setPayment] = useState(currentUser?.payment || 0);

  const handleSignOut = () => {
    dispatch(signOut());
    navigate('/SignIn');
  };
  
  const handleDeleteAccount = async () => {
    try {
      const res = await fetch(`/api/user/delete-user/${currentUser._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        window.location.href = '/Login';
      } else {
        alert('Failed to delete account');
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('An error occurred while deleting the account.');
    }
  };

  const handleUpdatePlanDetails = async () => {
    try {
      // Prepare the updated details to be sent to the backend
      const updatedDetails = {
        cycleWeeks,
        payment,
      };
  
      // Send the PUT request to update the user details
      const res = await fetch(`/api/user/set-details/${currentUser._id}`, {
        method: 'PUT', // Use 'PUT' for updating resources
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedDetails),
      });
  
      const data = await res.json();
      if (!res.ok) {
        // Alert failure if the response is not ok
        alert(data.message || 'Failed to update plan details.');
        return;
      }
  
      // Alert success and navigate to the profile page
      alert('Plan details updated successfully!');
      navigate('/Profile');
    } catch (error: any) {
      // Handle error
      console.error('An error occurred:', error);
      alert('An error occurred while updating plan details. Please try again.');
    }
  };
  
  const handleUpdatePassword = () => {
    navigate('/UpdatePassword');
  };

  const handleOpenDialog = () => {
    setIsDialogOpen(true);
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="container mx-auto p-4 max-w-lg">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">User Profile</h2>

          <div className="mb-4">
            <label className="block text-gray-700">Email</label>
            <input
              type="text"
              value={currentUser?.email || ''}
              disabled
              className="w-full px-4 py-2 border rounded-lg bg-gray-100"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">First Name</label>
            <input
              type="text"
              value={currentUser?.fname || ''}
              disabled
              className="w-full px-4 py-2 border rounded-lg bg-gray-100"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Last Name</label>
            <input
              type="text"
              value={currentUser?.lname || ''}
              disabled
              className="w-full px-4 py-2 border rounded-lg bg-gray-100"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Cycle Electricity Payment</label>
            <div className="flex items-center border rounded-lg bg-gray-100">
              <span className="px-4 text-gray-700">$</span>
              <input
                type="text"
                value={payment}
                onChange={(e) => {
                  const value = e.target.value;
                  // Only allow numbers and handle empty input (set to 0)
                  if (/^\d*$/.test(value)) {
                    setPayment(value === '' ? '' : Number(value));
                  }
                }}
                className="w-full px-4 py-2 bg-gray-100 border-none"
                placeholder="Enter amount"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Weeks in a Cycle</label>
            <input
              type="text"
              value={cycleWeeks}
              onChange={(e) => setCycleWeeks(Number(e.target.value))}
              className="w-full px-4 py-2 border rounded-lg bg-gray-100"
            />
          </div>

          <div className="mb-6">
            <button onClick={handleUpdatePlanDetails} className="bg-green-600 text-white w-full py-2 rounded-lg">
              UPDATE PLAN DETAILS
            </button>
          </div>

          <div className="mb-6">
            <button onClick={handleUpdatePassword} className="bg-green-600 text-white w-full py-2 rounded-lg">
              UPDATE PASSWORD
            </button>
          </div>

          <button
            onClick={handleSignOut}
            className="bg-red-600 text-white w-full py-2 rounded-lg mb-4"
          >
            SIGN OUT
          </button>

          <button
            onClick={handleOpenDialog}
            className="bg-red-600 text-white w-full py-2 rounded-lg"
          >
            Delete Account
          </button>

          <DeleteAccountDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            onDelete={handleDeleteAccount}
          />
        </div>
      </div>
    </div>
  );
}
