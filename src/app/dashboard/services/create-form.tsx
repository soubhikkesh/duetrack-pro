'use client'
import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createServiceAction } from './actions'

export function CreateServiceForm() {
    const [isOpen, setIsOpen] = useState(false)

    if (!isOpen) {
        return (
            <button onClick={() => setIsOpen(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-500 text-sm font-medium">
                <Plus size={18} /> Add Service
            </button>
        )
    }

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">New Service</h3>
                    <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-500">
                        <X size={20} />
                    </button>
                </div>
                <form action={async (formData) => {
                    await createServiceAction(formData)
                    setIsOpen(false)
                }}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Name</label>
                            <input type="text" name="name" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder="GST Return" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Frequency</label>
                            <select name="frequency" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                                <option value="monthly">Monthly</option>
                                <option value="quarterly">Quarterly</option>
                                <option value="half-yearly">Half-Yearly</option>
                                <option value="yearly">Yearly</option>
                                <option value="one-time">One Time</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Description</label>
                            <input type="text" name="description" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                        </div>
                        <div className="flex justify-end pt-2">
                            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-500 text-sm font-medium">
                                Save
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}
