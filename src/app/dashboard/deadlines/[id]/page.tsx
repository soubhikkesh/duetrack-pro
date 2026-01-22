import { createClient } from '@/utils/supabase/server'
import { UploadProofForm } from './upload-form'
import { format, parseISO } from 'date-fns'
import Link from 'next/link'
import { ArrowLeft, CheckCircle, FileText } from 'lucide-react'
import { markCompleteAction, markPendingAction } from './actions'
import { DownloadButton } from './download-button'
import { Deadline, Proof } from '@/types'

export default async function DeadlineDetailsPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { id } = params

    const { data: deadlineData } = await supabase
        .from('deadlines')
        .select(`
            *,
            clients (name),
            services (name)
        `)
        .eq('id', id)
        .single()

    const deadline = deadlineData as unknown as Deadline

    const { data: proofsData } = await supabase
        .from('proofs')
        .select('*, users(full_name)')
        .eq('deadline_id', id)
        .order('uploaded_at', { ascending: false })

    const proofs = proofsData as unknown as Proof[]

    if (!deadline) return <div>Deadline not found</div>

    return (
        <div className="max-w-4xl mx-auto">
             <div className="mb-6">
                <Link href="/dashboard" className="flex items-center text-sm text-gray-500 hover:text-gray-900 mb-2">
                   <ArrowLeft size={16} className="mr-1"/> Back to Dashboard
                </Link>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{deadline.clients.name}</h1>
                        <p className="text-lg text-gray-600">{deadline.services.name} - {deadline.period_label}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Due Date</p>
                        <p className="text-xl font-medium text-gray-900">{format(parseISO(deadline.due_date), 'MMM d, yyyy')}</p>
                        <div className={`mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            deadline.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                            {deadline.status.toUpperCase()}
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white shadow sm:rounded-lg mb-6">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Actions</h3>
                    <div className="flex gap-4">
                        {deadline.status === 'pending' ? (
                            <form action={markCompleteAction.bind(null, id)}>
                                <button className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-500">
                                    <CheckCircle size={18} /> Mark as Completed
                                </button>
                            </form>
                        ) : (
                             <form action={markPendingAction.bind(null, id)}>
                                <button className="flex items-center gap-2 bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-500">
                                    Mark as Pending
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Proof of Filing</h3>
                </div>
                <div className="px-4 py-5 sm:p-6">
                    <UploadProofForm deadlineId={id} />

                    <ul className="mt-6 divide-y divide-gray-200">
                        {proofs?.map((proof) => (
                            <li key={proof.id} className="py-3 flex justify-between items-center">
                                <div className="flex items-center">
                                    <FileText className="h-5 w-5 text-gray-400 mr-3" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{proof.file_name}</p>
                                        <p className="text-xs text-gray-500">
                                            Uploaded by {proof.users?.full_name || 'Unknown'} on {format(parseISO(proof.uploaded_at), 'MMM d, HH:mm')}
                                        </p>
                                    </div>
                                </div>
                                <DownloadButton path={proof.file_path} fileName={proof.file_name} />
                            </li>
                        ))}
                         {(!proofs || proofs.length === 0) && (
                            <li className="text-sm text-gray-500 text-center py-4">No proofs uploaded yet.</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    )
}
