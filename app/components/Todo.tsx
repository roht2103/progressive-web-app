'use client';

import { useState } from 'react';
import Navigator from './navigator'

const Todo = () => {
    const [isOnline, setIsOnline] = useState(true);
    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <Navigator isOnline={isOnline} setIsOnline={setIsOnline} />
            <span className="flex items-center justify-center">
                <h1 className="text-2xl font-bold">Todo Component</h1>
                <h1 className="">{isOnline ? "Online" : "Offline"}</h1>
            </span>
        </div>
    )
};  

export default Todo;