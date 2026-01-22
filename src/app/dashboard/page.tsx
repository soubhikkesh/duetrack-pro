import { createClient } from '@/utils/supabase/server'
import { startOfToday, endOfWeek, format, isBefore, isSameDay, isAfter, parseISO } from 'date-fns'
import { AlertCircle, Calendar, Clock } from 'lucide-react'
import Link from 'next/link'
import clsx from 'clsx'
import { ComponentType } from 'react'
import { Deadline } from '@/types'

export default async function DashboardPage() {
  const supabase = createClient()
  const today = startOfToday()

  // Fetch all pending deadlines for the firm
  const { data, error } = await supabase
    .from('deadlines')
    .select(`
      *,
      clients (name),
      services (name)
    `)
    .eq('status', 'pending')
    .order('due_date', { ascending: true })

  if (error) {
    console.error(error)
    return <div className="p-4 text-red-600">Error loading dashboard data.</div>
  }

  // Cast data to typed array
  const deadlines = data as unknown as Deadline[]

  const overdue = deadlines.filter(d => isBefore(parseISO(d.due_date), today))
  const dueToday = deadlines.filter(d => isSameDay(parseISO(d.due_date), today))
  const dueThisWeek = deadlines.filter(d => {
    const date = parseISO(d.due_date)
    return isAfter(date, today) && (isBefore(date, endOfWeek(today)) || isSameDay(date, endOfWeek(today)))
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <SummaryCard
          title="Overdue"
          count={overdue.length}
          icon={AlertCircle}
          color="text-red-600"
          bgColor="bg-red-50"
        />
        <SummaryCard
          title="Due Today"
          count={dueToday.length}
          icon={Clock}
          color="text-orange-600"
          bgColor="bg-orange-50"
        />
        <SummaryCard
          title="Upcoming This Week"
          count={dueThisWeek.length}
          icon={Calendar}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <DeadlineList title="Overdue Items" deadlines={overdue} type="overdue" />
         <DeadlineList title="Due Today" deadlines={dueToday} type="today" />
      </div>

       <div className="mt-6">
         <DeadlineList title="Upcoming This Week" deadlines={dueThisWeek} type="week" />
       </div>
    </div>
  )
}

function SummaryCard({ title, count, icon: Icon, color, bgColor }: { title: string, count: number, icon: ComponentType<{ className?: string }>, color: string, bgColor: string }) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow">
      <div className="p-5">
        <div className="flex items-center">
          <div className={clsx("flex-shrink-0 rounded-md p-3", bgColor)}>
            <Icon className={clsx("h-6 w-6", color)} />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="truncate text-sm font-medium text-gray-500">{title}</dt>
              <dd>
                <div className="text-lg font-medium text-gray-900">{count}</div>
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}

function DeadlineList({ title, deadlines, type }: { title: string, deadlines: Deadline[], type: 'overdue' | 'today' | 'week' }) {
  if (deadlines.length === 0) {
    return (
        <div className="overflow-hidden rounded-lg bg-white shadow min-h-[150px] flex flex-col">
            <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
                <h3 className="text-base font-semibold leading-6 text-gray-900">{title}</h3>
            </div>
            <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                No deadlines found.
            </div>
        </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg bg-white shadow">
       <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
        <h3 className={clsx("text-base font-semibold leading-6", type === 'overdue' ? "text-red-600" : "text-gray-900")}>
          {title}
        </h3>
      </div>
      <ul role="list" className="divide-y divide-gray-200 max-h-[300px] overflow-y-auto">
        {deadlines.map((deadline) => (
          <li key={deadline.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
             <div className="flex items-center justify-between">
                <div className="truncate mr-4">
                   <p className="font-medium text-indigo-600 truncate">{deadline.clients.name}</p>
                   <p className="flex items-center text-sm text-gray-500">
                      {deadline.services.name} {deadline.period_label ? `- ${deadline.period_label}` : ''}
                   </p>
                </div>
                <div className="flex-shrink-0 flex flex-col items-end">
                   <p className={clsx("text-sm", type === 'overdue' ? "text-red-600 font-medium" : "text-gray-500")}>
                     {format(parseISO(deadline.due_date), 'MMM d, yyyy')}
                   </p>
                   <Link href={`/dashboard/deadlines/${deadline.id}`} className="mt-1 text-xs text-indigo-600 hover:text-indigo-500 font-medium">
                      Status: {deadline.status}
                   </Link>
                </div>
             </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
