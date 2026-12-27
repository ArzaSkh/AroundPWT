import Script from 'next/script'
import cafes from '../src/cafes.json'
import stays from '../src/stays.json'
import tours from '../src/sights.json'
import food from '../src/food2.json'

const sections = [
  ['Wisata', 'tour', tours], ['Kafe', 'cafe', cafes],
  ['Kuliner', 'food', food], ['Menginap', 'stay', stays]
] as const

export default function Home() {
  return <>
    <div id="guide">
      <main className="wrap tw:py-12">
        <h1>AroundPWT</h1>
        <p>Wisata, kafe, kuliner dan penginapan di Purwokerto dan sekitarnya.</p>
        <div className="tw:grid tw:gap-8 tw:md:grid-cols-4">
          {sections.map(([name, path, records]) =>
            <section key={path}>
              <h2><a href={'#'+path}>{name}</a></h2>
              {records.slice(0,3).map(p =>
                <p key={p.id}><a href={'#place/'+p.id}>{p.name}</a><br/>{p.area}</p>
              )}
            </section>)}
        </div>
        <noscript>Aktifkan JavaScript untuk menggunakan pencarian, rute bus dan peta.</noscript>
      </main>
    </div>
    <Script src="/guide.js" strategy="afterInteractive" />
  </>
}
