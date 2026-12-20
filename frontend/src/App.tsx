import { useEffect, useState } from 'react'
import hakuryuaki from "./images/hakuryuaki.jpg"
import './App.css'

type Category = 'all' | 'illustration' | 'comiket' | 'creation'

type ApiPost = {
  id: number;
  title: string;
  category: string;
  character: string;
  tags: string[];
  date: string;
  summary: string;
  detail: string;
  imageColor: string;
};

type BoardPost = {
  number: number;
  author: string;
  content: string;
  postedAt?: string;
};

interface PostItem {
  id: number
  title: string
  category: Exclude<Category, 'all'>
  character?: string
  tags: string[]
  date: string
  summary: string
  detail: string
  imageColor: string
  imageUrl?: string
}

// 投稿 id ごとに表示する画像（ローカル画像は import して指定、未用意分は仮URL）
const ID_IMAGE_MAP: Record<number, string> = {
  1: hakuryuaki,
  2: 'https://placehold.co/600x340/fce7f3/374151?text=ID+2+Comiket',
  3: 'https://placehold.co/600x340/dcfce7/374151?text=ID+3+RPG+Maker+MZ',
  4: 'https://placehold.co/600x340/fef3c7/374151?text=ID+4+Illustration',
}

const DUMMY_POSTS: PostItem[] = [
  {
    id: 1,
    title: 'オリジナルキャラ「アキ」立ち絵ラフ',
    category: 'illustration',
    character: 'アキ',
    tags: ['オリジナル', '立ち絵', 'ラフ'],
    date: '2026-12-01',
    summary: '新衣装の配色テストと表情差分のメモ。',
    detail:
      '青を基調にしつつ、アクセントに淡いオレンジを入れてみました。次回は戦闘ポーズの差分も描く予定です。',
    imageColor: '#dbeafe',
  },
  {
    id: 2,
    title: 'コミケ参加記録・スペース設営と反省メモ',
    category: 'comiket',
    tags: ['コミケ', 'イベント記録', '頒布物'],
    date: '2026-11-24',
    summary: '新刊セットの搬入数やポスタースタンドの高さ調整について。',
    detail:
      '朝イチの設営は30分で完了。値札はもう少し大きめのフォントにした方が遠くから見やすそうでした。',
    imageColor: '#fce7f3',
  },
  {
    id: 3,
    title: 'RPGツクールMZ 戦闘テンポ改善とプラグイン整理',
    category: 'creation',
    character: 'ルナ',
    tags: ['ツクールMZ', 'ゲーム制作', 'メモ'],
    date: '2026-11-18',
    summary: 'メッセージ表示速度とスキル演出のウェイトを見直した記録。',
    detail:
      '通常攻撃のアニメーション時間を短縮し、テンポよく周回できるように調整しました。',
    imageColor: '#dcfce7',
  },
  {
    id: 4,
    title: '「ルナ」冬の私服イラスト',
    category: 'illustration',
    character: 'ルナ',
    tags: ['オリジナル', '冬服', 'カラー'],
    date: '2026-11-10',
    summary: 'マフラーとコートの質感練習を兼ねた1枚。',
    detail:
      '背景をシンプルにしてキャラクターの表情が目立つようにまとめました。',
    imageColor: '#fef3c7',
  },
]

const CATEGORY_LABELS: Record<Category, string> = {
  all: 'すべて',
  illustration: 'イラスト',
  comiket: 'コミケ・活動記録',
  creation: '創作・ツクールMZ',
}

function getPostImage(post: PostItem): string | undefined {
  return post.imageUrl ?? ID_IMAGE_MAP[post.id]
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export function App() {
  const [posts, setPosts] = useState<PostItem[]>(DUMMY_POSTS)
  const [selectedCategory, setSelectedCategory] = useState<Category>('all')
  const [selectedCharacter, setSelectedCharacter] = useState<string>('すべて')
  const [searchTag, setSearchTag] = useState<string>('')
  const [activePost, setActivePost] = useState<PostItem | null>(null)

  const [boardPosts, setBoardPosts] = useState<BoardPost[]>([])
  const [boardAuthor, setBoardAuthor] = useState('')
  const [boardContent, setBoardContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [boardError, setBoardError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/posts`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<ApiPost[]>
      })
      .then((data) => {
        const validCategories: Exclude<Category, 'all'>[] = [
          'illustration',
          'comiket',
          'creation',
        ]
        const mapped: PostItem[] = data.map((item) => ({
          id: item.id,
          title: item.title,
          category: validCategories.includes(item.category as Exclude<Category, 'all'>)
            ? (item.category as Exclude<Category, 'all'>)
            : 'illustration',
          character: item.character || undefined,
          tags: item.tags ?? [],
          date: item.date,
          summary: item.summary,
          detail: item.detail,
          imageColor: item.imageColor || '#dbeafe',
        }))
        if (mapped.length > 0) {
          setPosts(mapped)
        }
      })
      .catch((err) => {
        console.warn('API取得に失敗したためダミーデータを表示中:', err)
      })
  }, [])

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/board`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`掲示板取得エラー: HTTP ${res.status}`)
        return res.json() as Promise<BoardPost[]>
      })
      .then((data) => {
        setBoardPosts(data)
        setBoardError(null)
      })
      .catch((err) => {
        console.warn('掲示板の取得に失敗:', err)
        setBoardError(`掲示板を取得できません（${API_BASE_URL}/api/board）`)
      })
  }, [])


  const handleBoardSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!boardContent.trim() || submitting) return

    setSubmitting(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/board`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: boardAuthor,
          content: boardContent,
        }),
      })

      if (res.ok) {
        const created = (await res.json()) as BoardPost
        setBoardPosts((prev) => [...prev, created])
        setBoardContent('')
      }
    } finally {
      setSubmitting(false)
    }
  }
  const characters = ['すべて', 'アキ', 'ルナ']

  const filteredPosts = posts.filter((post) => {
    const matchCategory =
      selectedCategory === 'all' || post.category === selectedCategory
    const matchCharacter =
      selectedCharacter === 'すべて' || post.character === selectedCharacter
    const keyword = searchTag.trim().toLowerCase()
    const matchTag =
      keyword === '' ||
      post.tags.some((t) => t.toLowerCase().includes(keyword)) ||
      post.title.toLowerCase().includes(keyword)

    return matchCategory && matchCharacter && matchTag
  })

  const activeImageSrc = activePost ? getPostImage(activePost) : undefined

  return (
    <div className="site-wrapper">
      <header className="site-header">
        <div className="container header-inner">
          <div>
            <h1 className="site-title">WO Creative Archive</h1>
            <p className="site-subtitle">
              イラスト・コミケ参加記録・RPGツクールMZ創作まとめ
            </p>
          </div>
          <nav className="nav-tabs" aria-label="カテゴリ切り替え">
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`nav-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="container main-content">
        <section className="filter-box" aria-label="絞り込み">
          <div className="filter-row">
            <span className="filter-label">キャラクター:</span>
            <div className="chip-group">
              {characters.map((char) => (
                <button
                  key={char}
                  type="button"
                  className={`chip ${selectedCharacter === char ? 'active' : ''}`}
                  onClick={() => setSelectedCharacter(char)}
                >
                  {char}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-row">
            <label htmlFor="tag-search" className="filter-label">
              タグ・キーワード:
            </label>
            <input
              id="tag-search"
              type="text"
              className="search-input"
              placeholder="例: コミケ / ツクールMZ / アキ"
              value={searchTag}
              onChange={(e) => setSearchTag(e.target.value)}
            />
          </div>
        </section>

        <section aria-label="投稿一覧">
          <div className="section-head">
            <h2>{CATEGORY_LABELS[selectedCategory]}の一覧</h2>
            <span className="count-text">{filteredPosts.length} 件</span>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="empty-state">
              <p>該当する投稿はまだありません（0件）</p>
              <button
                type="button"
                className="reset-btn"
                onClick={() => {
                  setSelectedCategory('all')
                  setSelectedCharacter('すべて')
                  setSearchTag('')
                }}
              >
                絞り込みをリセット
              </button>
            </div>
          ) : (
            <div className="card-grid">
              {filteredPosts.map((post) => {
                const thumbSrc = getPostImage(post)

                return (
                  <article
                    key={post.id}
                    className="post-card"
                    onClick={() => setActivePost(post)}
                  >
                    <div
                      className="thumb-box"
                      style={{ backgroundColor: post.imageColor }}
                    >
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt={post.title}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <span>{CATEGORY_LABELS[post.category]}</span>
                      )}
                    </div>
                    <div className="card-body">
                      <div className="meta-row">
                        <time>{post.date}</time>
                        {post.character && (
                          <span className="char-badge">{post.character}</span>
                        )}
                      </div>
                      <h3 className="card-title">{post.title}</h3>
                      <p className="card-summary">{post.summary}</p>
                      <div className="tag-list">
                        {post.tags.map((tag) => (
                          <span key={tag} className="tag">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>

      {activePost && (
        <div className="modal-backdrop" onClick={() => setActivePost(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="char-badge">
                {CATEGORY_LABELS[activePost.category]}
              </span>
              <button
                type="button"
                className="close-btn"
                onClick={() => setActivePost(null)}
              >
                閉じる
              </button>
            </div>
            <h2>{activePost.title}</h2>
            <p className="modal-date">公開日: {activePost.date}</p>
            <div
              className="modal-image"
              style={{ backgroundColor: activePost.imageColor }}
            >
              {activeImageSrc ? (
                <img
                  src={activeImageSrc}
                  alt={activePost.title}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <span>ここにイラストやスクリーンショットが表示されます</span>
              )}
            </div>
            <p className="modal-detail">{activePost.detail}</p>
            <div className="tag-list">
              {activePost.tags.map((tag) => (
                <span key={tag} className="tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div>
        <section className="filter-box" style={{ marginTop: '28px' }}>
          <h2>自由掲示板</h2>

          <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
            {boardPosts.map((item) => (
              <div
                key={item.number}
                style={{
                  padding: '10px 12px',
                  background: '#f8fafc',
                  borderRadius: '6px',
                  borderLeft: '3px solid #64748b',
                }}
              >
                <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                  <strong>{item.number}</strong> ：
                  <span style={{ color: '#15803d', fontWeight: 600 }}>
                    {item.author}
                  </span>{' '}
                  ： {item.postedAt}
                </div>
                <p style={{ margin: '6px 0 0', whiteSpace: 'pre-line' }}>
                  {item.content}
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleBoardSubmit}
            style={{ display: 'grid', gap: '8px', marginTop: '18px' }}
          >
            <input
              type="text"
              className="search-input"
              placeholder="名前（省略可：名無しさん）"
              value={boardAuthor}
              onChange={(e) => setBoardAuthor(e.target.value)}
            />
            <textarea
              className="search-input"
              rows={4}
              placeholder="ここに書き込みを入力（改行も反映されます）"
              value={boardContent}
              onChange={(e) => setBoardContent(e.target.value)}
            />
            <button
              type="submit"
              className="nav-btn active"
              style={{ width: 'fit-content' }}
            >
              書き込む
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default App