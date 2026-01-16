'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Profile, ChipBalance, ChipTransaction } from '@/types/database'

export default function ChipsPage() {
  const [user, setUser] = useState<{ id: string } | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [balance, setBalance] = useState<ChipBalance | null>(null)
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
      setUser(user)

      // プロフィール取得
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      setProfile(profileData)

      // チップ残高取得
      const { data: balanceData } = await supabase
        .from('chip_balances')
        .select('*')
        .eq('user_id', user.id)
        .single()
      setBalance(balanceData)

      // 取引履歴取得
      const { data: txData } = await supabase
        .from('chip_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)
      setTransactions(txData || [])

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
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500">ログインしてください</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">チップ管理</h1>

      {/* 残高カード */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-xl shadow-md p-6 text-white mb-8">
        <div className="text-green-100 text-sm mb-1">現在の残高</div>
        <div className="text-4xl font-bold">
          {balance?.balance?.toLocaleString() ?? 0}
          <span className="text-lg ml-2">chips</span>
        </div>
        <div className="mt-4 text-green-100">
          {profile?.display_name}
        </div>
      </div>

      {/* 取引履歴 */}
      <div className="bg-white rounded-xl shadow-md">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-bold text-gray-800">取引履歴</h2>
          <Link href="/chips/history" className="text-green-600 hover:text-green-700 text-sm">
            すべて見る
          </Link>
        </div>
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
          <div className="p-8 text-center text-gray-500">
            取引履歴はありません
          </div>
        )}
      </div>
    </div>
  )
}
