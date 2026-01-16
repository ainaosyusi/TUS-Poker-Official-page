'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Announcement, AnnouncementComment, Profile, Database } from '@/types/database'

type CommentInsert = Database['public']['Tables']['announcement_comments']['Insert']

type AnnouncementWithAuthor = Announcement & { profiles: Profile | null }
type CommentWithAuthor = AnnouncementComment & { profiles: Profile | null }

export default function AnnouncementDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [announcement, setAnnouncement] = useState<AnnouncementWithAuthor | null>(null)
  const [comments, setComments] = useState<CommentWithAuthor[]>([])
  const [user, setUser] = useState<{ id: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()

      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      // お知らせ取得
      const { data: announcementData } = await supabase
        .from('announcements')
        .select('*, profiles(display_name)')
        .eq('id', id)
        .single()
      setAnnouncement(announcementData as AnnouncementWithAuthor | null)

      // コメント取得
      const { data: commentsData } = await supabase
        .from('announcement_comments')
        .select('*, profiles(display_name)')
        .eq('announcement_id', id)
        .order('created_at', { ascending: true })
      setComments(commentsData as CommentWithAuthor[] || [])

      setLoading(false)
    }

    fetchData()
  }, [id])

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !newComment.trim()) return

    setSubmitting(true)
    const supabase = createClient()

    const insertData: CommentInsert = {
      announcement_id: id,
      author_id: user.id,
      content: newComment.trim(),
    }
    const { error } = await supabase.from('announcement_comments').insert(insertData as never)

    if (!error) {
      setNewComment('')
      // コメント再取得
      const { data: commentsData } = await supabase
        .from('announcement_comments')
        .select('*, profiles(display_name)')
        .eq('announcement_id', id)
        .order('created_at', { ascending: true })
      setComments(commentsData as CommentWithAuthor[] || [])
    }

    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!announcement) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500">お知らせが見つかりません</p>
          <Link href="/announcements" className="text-green-600 hover:text-green-700 mt-4 inline-block">
            一覧に戻る
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/announcements" className="text-green-600 hover:text-green-700 text-sm mb-4 inline-block">
        &larr; 一覧に戻る
      </Link>

      {/* お知らせ本文 */}
      <article className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{announcement.title}</h1>
        <div className="text-sm text-gray-500 mb-4">
          {announcement.profiles?.display_name || '不明'} /
          {new Date(announcement.created_at).toLocaleDateString('ja-JP')}
        </div>
        <div className="prose prose-green max-w-none">
          <p className="text-gray-700 whitespace-pre-wrap">{announcement.content}</p>
        </div>
      </article>

      {/* コメントセクション */}
      <section className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">
          コメント ({comments.length})
        </h2>

        {/* コメント一覧 */}
        {comments.length > 0 ? (
          <ul className="space-y-4 mb-6">
            {comments.map((comment) => (
              <li key={comment.id} className="border-l-4 border-green-200 pl-4 py-2">
                <div className="text-sm text-gray-500 mb-1">
                  {comment.profiles?.display_name || '不明'} /
                  {new Date(comment.created_at).toLocaleString('ja-JP')}
                </div>
                <p className="text-gray-700">{comment.content}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-center py-4 mb-6">コメントはありません</p>
        )}

        {/* コメント投稿フォーム */}
        {user ? (
          <form onSubmit={handleSubmitComment}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 mb-2"
              placeholder="コメントを入力..."
            />
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? '投稿中...' : 'コメントする'}
            </button>
          </form>
        ) : (
          <p className="text-gray-500 text-sm">
            コメントするには<Link href="/login" className="text-green-600 hover:text-green-700">ログイン</Link>してください
          </p>
        )}
      </section>
    </div>
  )
}
