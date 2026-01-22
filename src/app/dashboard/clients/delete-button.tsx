'use client'
import { Trash2 } from 'lucide-react'
import { deleteClientAction } from './actions'

export function DeleteClientButton({ id }: { id: string }) {
    return (
        <button
            onClick={async () => {
                if(confirm('Are you sure you want to delete this client?')) await deleteClientAction(id)
            }}
            className="text-red-600 hover:text-red-900"
            title="Delete Client"
        >
            <Trash2 size={18} />
        </button>
    )
}
