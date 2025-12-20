'use client';

import { useState, useEffect } from 'react';
import Navigator from './navigator'
import { Input } from "@/components/ui/input"
import { ArrowUpIcon, ArrowRightIcon, Trash2Icon } from "lucide-react"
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
    const [tasks, setTasks] = useState<Array<{ id: string; title: string; status: string; completed: boolean }>>([]);
    const [uuid, setUuid] = useState<string | null>(null);
    const [username, setUsername] = useState<string>("");
    const [storedUuid, setStoredUuid] = useState<string | null>(null);
    const [storedUsername, setStoredUsername] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

    const fetchTasks = async (userUuid: string) => {
        const response = await fetch(`${API_URL}/api/users/${userUuid}/tasks`);
        if (!response.ok) {
            throw new Error('Failed to fetch tasks');
        }
        const data = await response.json();
        setTasks(data);
    }

    useEffect(() => {
        setMounted(true);
        const uuid = localStorage.getItem('uuid');
        const username = localStorage.getItem('username');
        setStoredUuid(uuid);
        setStoredUsername(username);
        if (uuid) {
            fetchTasks(uuid);
        }
    }, []);

    // Prevent hydration mismatch by not rendering until mounted
    if (!mounted) {
        return null;
    }

    const createUser = async (e: React.FormEvent) => {
        e.preventDefault();
        const newUuid = crypto.randomUUID();
        setUuid(newUuid);
        localStorage.setItem('uuid', newUuid);
        localStorage.setItem('username', username);

        setStoredUuid(newUuid);
        setStoredUsername(username);

        try {
            const response = await fetch(`${API_URL}/api/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ uuid: newUuid, username }),
            });

            if (!response.ok) {
                throw new Error('Failed to create user');
            }
            toast.success("User created successfully! ", {
                description: username,
            });

        } catch (error) {
            console.error('Error creating user:', error);
            toast.error("Failed to create user", {
                description: "Please try again",
            });
        }
    };

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (task.trim() === "") return;
        const t = {
            id: Date.now().toString(),
            title: task.trim(),
            status: "pending",
            completed: false
        };

        try {
            const response = await fetch(`${API_URL}/api/users/${storedUuid}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ task: t }),
            });

            if (!response.ok) {
                throw new Error('Failed to add task');
            }

            setTasks(prevTasks => [...prevTasks, t]);
            toast.success("Task added successfully! ", {
                description: t.title,
            });
            setTask("");
        } catch (error) {
            console.error('Error adding task:', error);
            toast.error("Failed to add task", {
                description: "Please try again",
            });
        }
    };

    const toggleTaskStatus = async (task: { id: string; title: string; status: string; completed: boolean }) => {
        const response = await fetch(`${API_URL}/api/users/${storedUuid}/tasks/${task.id}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: task.status === "pending" ? "completed" : "pending" }),
        });
        if (!response.ok) {
            console.error('Failed to update task status');
            return;
        } else {
            const updatedTasks = tasks.map(t => {
                if (t.id === task.id) {
                    return { ...t, status: task.status === "pending" ? "completed" : "pending", completed: !t.completed };
                }
                return t;
            });
            setTasks(updatedTasks);
        }
    }

    const deleteTask = async (taskId: string) => {
        const response = await fetch(`${API_URL}/api/users/${storedUuid}/tasks/${taskId}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            console.error('Failed to delete task');
            return;
        } else {
            const updatedTasks = tasks.filter(t => t.id !== taskId);
            setTasks(updatedTasks);
        }
    }

    if (storedUuid) return (
        <div className="relative flex min-h-screen border-4 items-center justify-center">
            <Navigator isOnline={isOnline} setIsOnline={setIsOnline} />

            {/* Main Container */}
            <div className="space-y-8">

                {/* Header Section */}
                <div className="flex items-center justify-between gap-60">
                    <div className="space-y-2">
                        <div className="flex items-baseline gap-2">
                            <span className="text-md font-medium text-gray-500 dark:text-gray-400">👋 Welcome back,</span>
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

                <div className='space-y-3 max-h-96 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]'>
                    {
                        tasks && tasks.map((task, index) => (
                            <div key={index} className="group flex items-center justify-between bg-white p-4 shadow-sm transition-all hover:shadow-md hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700">
                                <div className='flex items-center gap-3 flex-1 min-w-0'>
                                    <Checkbox checked={task.completed} onCheckedChange={() => toggleTaskStatus(task)} value={task.title} id={`index-${index}`} className="shrink-0" />
                                    <Label htmlFor={`index-${index}`} className="cursor-pointer text-base font-medium text-gray-900 dark:text-white truncate">{task.title}</Label>
                                </div>
                                <span className='shrink-0 ml-4 rounded-lg bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400'>
                                    {new Date(Number(task.id)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' })}
                                </span>
                                <Trash2Icon className="h-4 w-4 ml-2 inline-block cursor-pointer text-red-500 hover:text-red-600" onClick={() => deleteTask(task.id)} />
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