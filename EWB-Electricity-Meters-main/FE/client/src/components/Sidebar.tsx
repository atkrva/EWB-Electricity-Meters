// src/Components/Sidebar.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from "../redux/user/userSlice.ts";


interface AccountInfo {
    username: string;
    email: string;
    profilePicture: string;
}

interface SidebarProps {
    accountInfo: AccountInfo;
}

const Sidebar: React.FC<SidebarProps> = ({ accountInfo }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleAccountDetails = () =>  {
      navigate('/Profile'); // Update to the correct route for account details
    };

  const handleLogOut = async () => {
    try {
      const response = await fetch('/api/auth/sign-out', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
  
      if (response.ok) {
        dispatch(signOut()); 
        navigate('/SignIn');
      } else {
        console.error('Failed to sign out:', response.statusText);
      }
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };
  
    
    return (
        <div className="w-72 h-screen bg-gray-200 text-green-600 p-6 shadow-lg flex flex-col">
            {/* Logo at the top corner */}
            <img 
                src="https://via.placeholder.com/150x50" // Replace with logo URL
                alt="Logo"
                className="w-full h-auto mb-5"
            />
            <img 
                src={accountInfo.profilePicture} 
                alt={`${accountInfo.username}'s profile`} 
                className="rounded-full w-16 h-16 mb-4"
            />
            <h2 className="text-2xl font-bold mb-2 text-green-600">{accountInfo.username}</h2>
            <p className="text-xl text-gray-600">{accountInfo.email}</p>
            <nav className="mt-4 flex-grow flex flex-col justify-between">
                <ul className="list-none p-0 space-y-2 mb-4">
                    <li>
                        <button
                            type="button"
                            className="w-full bg-green-600 text-white font-bold py-2 text-lg rounded-lg hover:bg-green-500 transition duration-300"
                            onClick={handleAccountDetails} >
                            Account Details
                        </button>
                    </li>
                </ul>
                {/* Logout Button*/}
                <button
                    onClick = {handleLogOut}
                    type="button"
                    className="w-full bg-green-600 text-white font-bold py-2 text-lg rounded-lg hover:bg-red-500 transition duration-300"
                >
                    Logout
                </button>
            </nav>
        </div>
    );
};

export default Sidebar;
