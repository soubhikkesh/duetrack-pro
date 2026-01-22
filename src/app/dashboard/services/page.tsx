import { createClient } from '@/utils/supabase/server'
import { CreateServiceForm } from './create-form'
import { DeleteServiceButton } from './delete-button'

export default async function ServicesPage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('users').select('role').eq('id', user?.id).single()

    if (profile?.role !== 'admin') {
        return <div className="p-6">Access Denied. Only Admins can manage services.</div>
    }

    const { data: services } = await supabase.from('services').select('*').order('created_at', { ascending: false })

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Services</h1>
                <CreateServiceForm />
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                   <thead className="bg-gray-50">
                     <tr>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Frequency</th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                       <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="bg-white divide-y divide-gray-200">
                     {services?.map((service) => (
                        <tr key={service.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{service.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{service.frequency}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.description}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <DeleteServiceButton id={service.id} />
                          </td>
                        </tr>
                     ))}
                   </tbody>
                </table>
                 {(!services || services.length === 0) && (
                    <div className="p-6 text-center text-gray-500">No services found.</div>
                )}
            </div>
        </div>
    )
}
