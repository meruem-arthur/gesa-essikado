'use client'
import { useEffect, useMemo, useState } from 'react'
import { getSoftware, getSiteContent } from '../../lib/queries'
import PageHero from '../../components/PageHero'

function normalizeUrl(url) {
  const v = String(url || '').trim()
  if (!v) return '#'
  return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`
}

export default function SoftwarePage() {
  const [items, setItems] = useState(null)
  const [content, setContent] = useState(null)
  const [active, setActive] = useState('All')
  const [copied, setCopied] = useState(null)

  useEffect(() => {
    getSoftware().then(setItems).catch(() => setItems([]))
    getSiteContent().then(setContent).catch(() => setContent(null))
  }, [])

  const categories = useMemo(() => {
    const cats = [...new Set((items || []).map(s => s.category).filter(Boolean))].sort()
    return ['All', ...cats]
  }, [items])

  const filtered = (items || []).filter(s => active === 'All' || s.category === active)

  async function copyLink(sw) {
    const url = normalizeUrl(sw.downloadUrl)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(sw.id)
      setTimeout(() => setCopied(c => (c === sw.id ? null : c)), 2000)
    } catch {
      window.prompt('Copy this link:', url)
    }
  }

  return (
    <>
      <PageHero
        imageUrl={content?.libraryHeroImageUrl}
        eyebrow="Desktop Programs"
        title="Software & Tools"
        subtitle="GIS, CAD, surveying and more — the programs GESA students use, with download links."
      />
      <section className="section pt-16">
        <div className="container-gesa">
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-3 mb-12">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActive(cat)}
                  className={`px-5 py-2.5 text-[11px] mono-label font-semibold border transition-colors ${
                    active === cat ? 'bg-gold text-navy border-gold' : 'border-line2 text-muted hover:border-gold'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {items === null ? (
            <p className="text-dim text-sm">Loading…</p>
          ) : filtered.length === 0 ? (
            <div className="border border-dashed border-line p-14 text-center text-dim text-sm">
              No software available yet. Check back soon.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(sw => (
                <div key={sw.id} className="card-gesa p-6 flex flex-col">
                  <div className="flex gap-4 mb-4">
                    {sw.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={sw.imageUrl} alt="" className="w-16 h-16 flex-none object-cover bg-panel" />
                    ) : (
                      <div className="w-16 h-16 flex-none bg-panel2 border border-line flex items-center justify-center text-gold text-2xl">
                        ▣
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-head font-bold text-lg text-ink leading-snug">{sw.name}</p>
                      <p className="mono-label text-[10px] text-goldLight mt-1">{sw.category}</p>
                      {sw.fileSize && <p className="mono-label text-[10px] text-dim mt-1">{sw.fileSize}</p>}
                    </div>
                  </div>

                  {sw.description && <p className="text-muted text-sm leading-relaxed mb-5">{sw.description}</p>}

                  <div className="mt-auto space-y-3">
                    <div className="flex gap-3">
                      <button
                        onClick={() => copyLink(sw)}
                        className="flex-1 px-4 py-2.5 text-[11px] mono-label font-semibold border border-line2 text-muted hover:border-gold hover:text-gold transition-colors"
                      >
                        {copied === sw.id ? 'Copied ✓' : 'Copy Link'}
                      </button>
                      <a
                        href={normalizeUrl(sw.downloadUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center px-4 py-2.5 text-[11px] mono-label font-semibold bg-gold text-navy border border-gold hover:bg-goldLight transition-colors"
                      >
                        Download ↗
                      </a>
                    </div>
                    {sw.installVideoUrl && (
                      <a
                        href={normalizeUrl(sw.installVideoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-center px-4 py-2.5 text-[11px] mono-label font-semibold border border-purpleSoft/50 text-purpleSoft hover:border-purpleSoft transition-colors"
                      >
                        ▶ Watch Install Guide
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
