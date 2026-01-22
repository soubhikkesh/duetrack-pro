'use client'
import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { assignServiceAction } from './actions'
import { Service } from '@/types'

export function AssignServiceForm({ clientId, services }: { clientId: string, services: Service[] }) {
    const [isOpen, setIsOpen] = useState(false)

    if (!isOpen) {
        return (
            <button onClick={() => setIsOpen(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-3 py-2 rounded-md hover:bg-indigo-500 text-sm font-medium mt-4">
                <Plus size={16} /> Assign Service
            </button>
        )
    }

    return (
        <div className="bg-gray-50 p-4 rounded-md border border-gray-200 mt-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-medium text-gray-900">Assign New Service</h3>
                <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-500">
                    <X size={16} />
                </button>
            </div>
            <form action={async (formData) => {
                await assignServiceAction(clientId, formData)
                setIsOpen(false)
            }}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-gray-700">Service</label>
                        <select name="serviceId" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm">
                            <option value="">Select Service</option>
                            {services.map(s => (
                                <option key={s.id} value={s.id}>{s.name} ({s.frequency})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-700">First Due Date</label>
                        <input type="date" name="firstDueDate" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-gray-700">Period Label</label>
                        <input type="text" name="periodLabel" placeholder="e.g. Jan 2024" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm" />
                    </div>
                </div>
                <div className="mt-4 flex justify-end">
                    <button type="submit" className="bg-indigo-600 text-white px-3 py-2 rounded-md hover:bg-indigo-500 text-sm font-medium">
                        Assign
                    </button>
                </div>
            </form>
        </div>
    )
}
