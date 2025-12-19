'use client';

import { useState, useEffect } from 'react';
import Navigator from './navigator'
import { Input } from "@/components/ui/input"
import { ArrowUpIcon, ArrowRightIcon } from "lucide-react"
import {
    InputGroupButton,
} from "@/components/ui/input-group"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

const Todo = () => {
    const [isOnline, setIsOnline] = useState(true);
    const [task, setTask] = useState("");
    const [tasks, setTasks] = useState<Array<{ id: number; text: string; completed: boolean }>>([]);
    const [uuid, setUuid] = useState<string | null>(null);
    const [username, setUsername] = useState<string>("");
    const [storedUuid, setStoredUuid] = useState<string | null>(null);
    const [storedUsername, setStoredUsername] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        setStoredUuid(localStorage.getItem('uuid'));
        setStoredUsername(localStorage.getItem('username'));
    }, []);

    // Prevent hydration mismatch by not rendering until mounted
    if (!mounted) {
        return null;
    }

    const createUser = (e: React.FormEvent) => {
        e.preventDefault();
        setUuid(crypto.randomUUID());
        localStorage.setItem('uuid', uuid || crypto.randomUUID());
        localStorage.setItem('username', username);

        setStoredUuid(localStorage.getItem('uuid'));
        setStoredUsername(localStorage.getItem('username'));
    };

    const addTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (task.trim() === "") return;
        const t = {
            id: Date.now(),
            text: task.trim(),
            completed: false
        };
        setTasks(prevTasks => [...prevTasks, t]);
        toast.success("Task added successfully! ", {
            description: t.text,
        });
        setTask("");
    };

    if (storedUuid) return (
        <div className="relative flex min-h-screen border-4 items-center justify-center">
            <Navigator isOnline={isOnline} setIsOnline={setIsOnline} />

            {/* Main Container */}
            <div className="space-y-8">

                {/* Header Section */}
                <div className="flex items-center justify-between gap-60">
                    <div className="space-y-2">
                        <div className="flex items-baseline gap-2">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Welcome back,</span>
                            <span className="text-base font-semibold text-gray-900 dark:text-white">{storedUsername}</span>
                        </div>
                        <h1 className="text-5xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Todo
                        </h1>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Stay organized and productive
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 shadow-sm transition-all hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
                        <div className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500 shadow-emerald-500/50 animate-pulse' : 'bg-red-500 shadow-red-500/50'} shadow-lg`}></div>
                        <span className="text-xs font-medium uppercase tracking-wide text-gray-700 dark:text-gray-300">
                            {isOnline ? "Online" : "Offline"}
                        </span>
                    </div>
                </div>


                {/* Input Section */}
                <form onSubmit={addTask} className="flex items-center w-full rounded-2xl border border-gray-200 bg-white p-1.5 shadow-lg shadow-gray-200/50 dark:border-gray-800 dark:bg-gray-900 dark:shadow-none">
                    <Input
                        onChange={(e) => setTask(e.target.value)}
                        value={task}
                        type="text"
                        placeholder="Add a new task..."
                        className="w-full border-0 bg-transparent text-base placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0 dark:placeholder:text-gray-500"
                    />
                    <InputGroupButton
                        variant="default"
                        className="h-8 w-8 rounded-xl "
                        size="icon-xs"
                        type='submit'
                    >
                        <ArrowUpIcon className="h-4 w-4" />
                        <span className="sr-only">Add Task</span>
                    </InputGroupButton>
                </form>

                <div className='max-h-96 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]'>
                    {
                        tasks && tasks.map((task, index) => (
                            <div key={index} className="flex items-center justify-between pb-4">
                                <span className='flex items-center'>
                                    <Checkbox value={task.text} id={`index-${index}`} />
                                    <Label htmlFor={`index-${index}`} className="ml-2 text-base text-gray-700 dark:text-gray-300">{task.text}</Label>
                                </span>
                                <p className='text-gray-600 italic text-sm'>added on {new Date(task.id).toLocaleString()}</p>
                            </div>
                        ))
                    }
                </div>
            </div>

            <Toaster />
        </div>
    ); else return <form className='relative flex min-h-screen border-4 items-center justify-center ' action="" onSubmit={createUser}>
        <Input value={username} onChange={(e) => setUsername(e.target.value)} className='w-2/5' placeholder='Enter user name' />
        <ArrowRightIcon type='submit' className="right-1/3 h-6 w-6 cursor-pointer" onClick={() => createUser} />
    </form>
};

export default Todo;