'use client'

import { useState } from 'react'

interface Player {
  id: string
  name: string
  balance: number // プラス=勝ち、マイナス=負け
}

interface Settlement {
  from: string
  to: string
  amount: number
}

export default function CalculatorPage() {
  const [players, setPlayers] = useState<Player[]>([
    { id: '1', name: '', balance: 0 },
    { id: '2', name: '', balance: 0 },
  ])
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [error, setError] = useState<string | null>(null)

  const addPlayer = () => {
    const newId = String(Date.now())
    setPlayers([...players, { id: newId, name: '', balance: 0 }])
  }

  const removePlayer = (id: string) => {
    if (players.length <= 2) return
    setPlayers(players.filter((p) => p.id !== id))
  }

  const updatePlayer = (id: string, field: 'name' | 'balance', value: string | number) => {
    setPlayers(
      players.map((p) =>
        p.id === id ? { ...p, [field]: field === 'balance' ? Number(value) : value } : p
      )
    )
  }

  const calculateSettlements = () => {
    setError(null)
    setSettlements([])

    // 名前が空のプレイヤーをチェック
    const emptyNames = players.filter((p) => !p.name.trim())
    if (emptyNames.length > 0) {
      setError('すべてのプレイヤーの名前を入力してください')
      return
    }

    // 合計が0かチェック
    const total = players.reduce((sum, p) => sum + p.balance, 0)
    if (total !== 0) {
      setError(`収支の合計が0ではありません（現在: ${total > 0 ? '+' : ''}${total}）`)
      return
    }

    // 勝者と敗者を分ける
    const winners = players.filter((p) => p.balance > 0).map((p) => ({ ...p }))
    const losers = players.filter((p) => p.balance < 0).map((p) => ({ ...p, balance: Math.abs(p.balance) }))

    // 金額でソート（大きい順）
    winners.sort((a, b) => b.balance - a.balance)
    losers.sort((a, b) => b.balance - a.balance)

    const result: Settlement[] = []

    // 貪欲法で最適な支払いを計算
    for (const loser of losers) {
      let remaining = loser.balance
      for (const winner of winners) {
        if (remaining <= 0) break
        if (winner.balance <= 0) continue

        const amount = Math.min(remaining, winner.balance)
        if (amount > 0) {
          result.push({
            from: loser.name,
            to: winner.name,
            amount,
          })
          remaining -= amount
          winner.balance -= amount
        }
      }
    }

    setSettlements(result)
  }

  const resetAll = () => {
    setPlayers([
      { id: '1', name: '', balance: 0 },
      { id: '2', name: '', balance: 0 },
    ])
    setSettlements([])
    setError(null)
  }

  const total = players.reduce((sum, p) => sum + p.balance, 0)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">チップ精算ツール</h1>
      <p className="text-gray-600 mb-6">
        ゲーム終了後の精算を計算します。各プレイヤーの収支（勝ちは+、負けは-）を入力してください。
      </p>

      {/* 入力フォーム */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="space-y-4">
          {players.map((player, index) => (
            <div key={player.id} className="flex items-center gap-4">
              <span className="text-gray-500 w-8">{index + 1}.</span>
              <input
                type="text"
                value={player.name}
                onChange={(e) => updatePlayer(player.id, 'name', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="名前"
              />
              <div className="relative">
                <input
                  type="number"
                  value={player.balance || ''}
                  onChange={(e) => updatePlayer(player.id, 'balance', e.target.value)}
                  className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  placeholder="収支"
                />
              </div>
              <button
                onClick={() => removePlayer(player.id)}
                disabled={players.length <= 2}
                className="text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-between items-center">
          <button
            onClick={addPlayer}
            className="text-green-600 hover:text-green-700 text-sm font-medium"
          >
            + プレイヤーを追加
          </button>
          <div className={`text-sm ${total === 0 ? 'text-green-600' : 'text-red-500'}`}>
            合計: {total > 0 ? '+' : ''}{total}
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="mt-6 flex gap-4">
          <button
            onClick={calculateSettlements}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            計算する
          </button>
          <button
            onClick={resetAll}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            リセット
          </button>
        </div>
      </div>

      {/* 結果表示 */}
      {settlements.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">精算結果</h2>
          <ul className="space-y-3">
            {settlements.map((settlement, index) => (
              <li
                key={index}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-red-600">{settlement.from}</span>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                  <span className="font-medium text-green-600">{settlement.to}</span>
                </div>
                <span className="font-bold text-gray-800">
                  {settlement.amount.toLocaleString()} chips
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-gray-500 text-center">
            {settlements.length}件の取引で精算完了
          </p>
        </div>
      )}
    </div>
  )
}
