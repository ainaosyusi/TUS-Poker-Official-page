'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ChipTransaction } from '@/types/database'

export default function ChipHistoryPage() {
  const [transactions, setTransactions] = useState<ChipTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLoading(false)
        return
      }

      const { data } = await supabase
        .from('chip_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      setTransactions(data || [])
      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="h-40 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">取引履歴</h1>

      <div className="bg-white rounded-xl shadow-md">
        {transactions.length > 0 ? (
          <ul className="divide-y">
            {transactions.map((tx) => (
              <li key={tx.id} className="p-4 flex justify-between items-center">
                <div>
                  <div className="font-medium text-gray-800">
                    {tx.type === 'game' ? 'ゲーム' : tx.type === 'admin_add' ? '付与' : '回収'}
                  </div>
                  <div className="text-sm text-gray-500">
                    {tx.description || '-'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(tx.created_at).toLocaleString('ja-JP')}
                  </div>
                </div>
                <div className={`font-bold ${tx.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {tx.amount >= 0 ? '+' : ''}{tx.amount.toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-12 text-center text-gray-500">
            取引履歴はありません
          </div>
        )}
      </div>
    </div>
  )
}
