'use client'
import { Trash2 } from 'lucide-react'
import { deleteServiceAction } from './actions'

export function DeleteServiceButton({ id }: { id: string }) {
    return (
        <button
            onClick={async () => {
                if(confirm('Are you sure you want to delete this service?')) await deleteServiceAction(id)
            }}
            className="text-red-600 hover:text-red-900"
        >
            <Trash2 size={18} />
        </button>
    )
}
