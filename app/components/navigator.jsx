'use client';

import React from 'react';
import { useEffect, useState } from 'react';
const Navigator = ({ isOnline, setIsOnline }) => {

  useEffect(() => {
    // Initial check when component mounts on the client
    setIsOnline(navigator.onLine);

    // Event handlers to update status dynamically
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup event listeners on unmount
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []); // Empty dependency array means this runs once on the client

  return isOnline
    // return (
    //     <div className="flex items-center justify-center h-screen">
    //         <span className={`text-2xl ${isOnline ? 'text-green-500' : 'text-red-500'}`}>
    //             {isOnline ? 'Online' : 'Offline'}
    //         </span>
    //     </div>
    // );
}

export default Navigator