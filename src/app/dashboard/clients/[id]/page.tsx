import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AssignServiceForm } from './assign-service-form'
import { format, parseISO } from 'date-fns'
import { Service, Deadline, ClientService } from '@/types'

export default async function ClientDetailsPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { id } = params

    const { data: client } = await supabase.from('clients').select('*').eq('id', id).single()

    // Active services
    const { data: activeServicesData } = await supabase
        .from('client_services')
        .select('*, services(*)')
        .eq('client_id', id)

    const activeServices = activeServicesData as unknown as ClientService[]

    // Available services (to assign)
    const { data: allServicesData } = await supabase.from('services').select('*')
    const allServices = allServicesData as unknown as Service[]

    const assignedServiceIds = activeServices?.map((as) => as.service_id) || []
    const availableServices = allServices?.filter((s) => !assignedServiceIds.includes(s.id)) || []

    // Deadlines
    const { data: deadlinesData } = await supabase
        .from('deadlines')
        .select('*, services(name)')
        .eq('client_id', id)
        .order('due_date', { ascending: false })

    const deadlines = deadlinesData as unknown as Deadline[]

    if (!client) return <div>Client not found</div>

    return (
        <div>
            <div className="mb-6">
                <Link href="/dashboard/clients" className="flex items-center text-sm text-gray-500 hover:text-gray-900 mb-2">
                   <ArrowLeft size={16} className="mr-1"/> Back to Clients
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
                <div className="mt-2 flex gap-4 text-sm text-gray-500">
                    {client.pan && <span>PAN: {client.pan}</span>}
                    {client.gstin && <span>GSTIN: {client.gstin}</span>}
                    {client.email && <span>Email: {client.email}</span>}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Services Section */}
                <div className="bg-white shadow sm:rounded-lg overflow-hidden">
                    <div className="px-4 py-5 sm:px-6 flex justify-between items-center bg-gray-50 border-b border-gray-200">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Assigned Services</h3>
                    </div>
                    <div className="px-4 py-5 sm:p-6">
                        {(!activeServices || activeServices.length === 0) ? (
                            <p className="text-sm text-gray-500">No services assigned.</p>
                        ) : (
                            <ul className="divide-y divide-gray-200">
                                {activeServices.map((as) => (
                                    <li key={as.id} className="py-3 flex justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{as.services.name}</p>
                                            <p className="text-xs text-gray-500 capitalize">{as.services.frequency}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {availableServices.length > 0 && (
                            <AssignServiceForm clientId={id} services={availableServices} />
                        )}
                    </div>
                </div>

                {/* Deadlines Section */}
                <div className="bg-white shadow sm:rounded-lg overflow-hidden">
                    <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Deadline History</h3>
                    </div>
                    <ul className="divide-y divide-gray-200 max-h-[500px] overflow-y-auto">
                        {deadlines?.map((deadline) => (
                            <li key={deadline.id} className="px-4 py-4 hover:bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-indigo-600">
                                            {deadline.services.name}
                                        </p>
                                        <p className="text-xs text-gray-500">{deadline.period_label}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-gray-900">
                                            {format(parseISO(deadline.due_date), 'MMM d, yyyy')}
                                        </p>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                                            deadline.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {deadline.status}
                                        </span>
                                    </div>
                                </div>
                            </li>
                        ))}
                         {(!deadlines || deadlines.length === 0) && (
                            <li className="px-4 py-4 text-sm text-gray-500 text-center">No deadlines found.</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    )
}
