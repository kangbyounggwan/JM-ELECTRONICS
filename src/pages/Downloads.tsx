import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, Copy, Download, FileCheck2, LockKeyhole, Monitor, NotebookTabs } from 'lucide-react'
import SEO from '../components/SEO'
import { useLanguage } from '../i18n/LanguageContext'
import DownloadHero from '../downloads/DownloadHero'
import FeedStatus from '../downloads/FeedStatus'
import { releasePaths } from '../downloads/catalog.mjs'
import { releaseDate, useReleases, type Release } from '../downloads/useReleases'

function Checksum({ value }: { value: string }) {
  const ko = useLanguage().lang === 'ko'
  const [result, setResult] = useState<'copied' | 'failed'>()
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }
  return (
    <details className="group/check">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 py-1 text-sm font-medium text-slate-600 hover:text-sky-800 [&::-webkit-details-marker]:hidden">
        <FileCheck2 size={16} aria-hidden="true" />
        {ko ? '파일 무결성 확인' : 'Check file integrity'} (SHA-256)
        <ChevronDown size={15} className="group-open/check:rotate-180" />
      </summary>
      <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg bg-slate-100 p-3 text-[13px]">
        <code className="min-w-0 flex-auto break-all select-all">{value}</code>
        <button className="flex cursor-pointer items-center gap-1.5 font-semibold text-sky-800" onClick={copy}>
          {result === 'copied' ? <Check size={15} /> : <Copy size={15} />}
          <span aria-live="polite">{result === 'copied' ? (ko ? '복사됨' : 'Copied') : (ko ? '복사' : 'Copy')}</span>
        </button>
        {result === 'failed' && <span role="alert">{ko ? '위 값을 선택해 복사하세요.' : 'Select the value and copy it manually.'}</span>}
      </div>
    </details>
  )
}

function Installer({ item }: { item: Release }) {
  const { lang } = useLanguage()
  const ko = lang === 'ko'
  const paths = releasePaths(item.version)
  return (
    <>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="grid size-15 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-[#164a72] to-[#102439] shadow-sm sm:size-19">
            <img className="w-[74%] brightness-0 invert" src="/logo.png" alt="" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-[1.45rem] font-bold tracking-tight sm:text-[1.8rem]">{ko ? 'JM 공정관리' : 'JM Process'}</h2>
              <span className="rounded-md bg-sky-50 px-2 py-1 text-[13px] font-bold whitespace-nowrap text-sky-800">
                {ko ? '최신' : 'Latest'} v{item.version}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-slate-600 sm:gap-x-2 sm:text-sm">
              <span className="inline-flex items-center gap-1.5"><Monitor className="hidden sm:block" size={16} />Windows x64</span>
              <span className="max-[379px]:hidden" aria-hidden="true">·</span><span className="max-[379px]:hidden">EXE</span><span aria-hidden="true">·</span><span>{(item.size / 1e6).toFixed(1)} MB</span>
            </div>
          </div>
        </div>
        <a href={paths.download} referrerPolicy="no-referrer" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#0969ac] px-8 py-3.5 text-[17px] font-bold text-white shadow-sm transition-colors hover:bg-[#064f83] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-sky-600">
          <Download size={21} aria-hidden="true" />{ko ? '설치 파일 다운로드' : 'Download installer'}
        </a>
      </div>
      <div className="mt-6 border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="text-sm break-all text-slate-600">{paths.filename}</p>
          <Checksum value={item.sha256} />
        </div>
      </div>
    </>
  )
}

function Changes({ item }: { item: Release }) {
  const { lang } = useLanguage()
  const notes = item.notes[lang].length ? item.notes[lang] : [...item.notes.ko, ...item.notes.en]
  if (notes.length === 0) return (
    <a className="text-sky-800 underline" href={releasePaths(item.version).details}>
      {lang === 'ko' ? '릴리즈 상세 보기' : 'View release details'}
    </a>
  )
  return (
    <ul className="space-y-3.5 text-[15px] leading-7 text-slate-700">
      {notes.map((note, i) => (
        <li key={i} className="flex gap-3 [overflow-wrap:anywhere]">
          <span aria-hidden="true" className="mt-[11px] size-1.5 shrink-0 rounded-full bg-[#3483b7]" />
          <span>{note}</span>
        </li>
      ))}
    </ul>
  )
}

function InstallationGuide() {
  const ko = useLanguage().lang === 'ko'
  return (
    <aside className="h-fit rounded-2xl bg-[#edf4fa] p-6 sm:p-7">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <NotebookTabs size={21} aria-hidden="true" className="text-sky-800" />{ko ? '설치 안내' : 'Installation guide'}
      </h2>
      <dl className="mt-5 space-y-4 text-[15px] leading-6.5 text-slate-700">
        <div>
          <dt className="mb-1 font-bold text-slate-900">{ko ? '기존 PC에서 업데이트할 때' : 'Updating an existing PC'}</dt>
          <dd>{ko ? '작업을 저장하고 JM 공정관리와 Excel을 종료하세요. 기존 설치 위치에 설치하면 사용하던 엑셀과 프로젝트를 이어서 쓸 수 있습니다.' : 'Save your work and close JM Process and Excel. Install in the same location to keep using your workbook and projects.'}</dd>
        </div>
        <div>
          <dt className="mb-1 font-bold text-slate-900">{ko ? '처음 설치할 때' : 'Installing for the first time'}</dt>
          <dd>{ko ? '누구나 설치 파일을 받을 수 있습니다. 업무를 시작하려면 회사 계정과 Microsoft Excel이 필요합니다. 작업용 엑셀은 사내 담당자에게 받아 연결하세요.' : 'Anyone can download the installer. To use the business features, sign in with a company account and connect your company workbook in Microsoft Excel.'}</dd>
        </div>
      </dl>
      <Link className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-sky-800 hover:underline" to="/contact">
        {ko ? '설치 문의하기' : 'Contact support'} <ArrowRight size={16} />
      </Link>
    </aside>
  )
}

export default function Downloads() {
  const { lang } = useLanguage()
  const ko = lang === 'ko'
  const { items, status, retry } = useReleases()
  const [latest, ...previous] = items
  const description = ko ? 'JM 공정관리의 최신 설치 파일과 버전별 변경 사항을 확인하세요.' : 'Get the latest JM Process installer and see what changed in each release.'
  return (
    <div className="bg-[#f8fafc] text-slate-900 [word-break:keep-all]">
      <SEO title={ko ? 'JM 공정관리 다운로드' : 'JM Process Downloads'} description={description} path="/downloads" image="https://www.jmelectronics.kr/logo.png" />
      <DownloadHero title={ko ? '다운로드 센터' : 'Download Center'}>{description}</DownloadHero>
      <div className="relative mx-auto -mt-14 max-w-6xl px-5 pb-10 sm:px-9 sm:pb-14">
        <section className="rounded-2xl border border-slate-200/90 bg-white px-5 py-6 shadow-[0_10px_32px_#1235540d] sm:px-9 sm:pt-8 sm:pb-5" aria-live="polite">
          {latest ? <Installer item={latest} /> : <FeedStatus status={status} retry={retry} />}
        </section>
        <div className="mt-10 grid gap-9 lg:grid-cols-[1.52fr_1fr] lg:gap-14">
          {latest && (
            <section>
              <h2 className="text-[1.5rem] font-bold tracking-tight">{ko ? '변경 내역' : 'Release notes'}</h2>
              <div className="mt-4 mb-5 flex items-center gap-3">
                <h3 className="text-lg font-bold text-sky-800">v{latest.version}</h3>
                <span className="h-3 w-px bg-slate-300" />
                <time dateTime={latest.date} className="text-sm text-slate-600">{releaseDate(latest.date, lang)}</time>
              </div>
              <Changes item={latest} />
              {latest.version === '3.3.2' && <p className="mt-5 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-600">
                {ko ? '3.3.2 설치 파일에는 디지털 서명이 없습니다. 설치 전 위의 SHA-256 값과 내려받은 파일의 값을 비교할 수 있습니다.' : 'The 3.3.2 installer is unsigned. You can compare its SHA-256 checksum with the value above before installing.'}
              </p>}
              {previous.length > 0 && <h3 className="mt-9 mb-3 text-lg font-bold">{ko ? '이전 버전' : 'Previous versions'}</h3>}
              {previous.map(item => (
                <details key={item.version} className="group/row border-t border-slate-200 py-4">
                  <summary className="flex cursor-pointer list-none items-center gap-3 text-sm [&::-webkit-details-marker]:hidden">
                    <strong>v{item.version}</strong><time dateTime={item.date}>{releaseDate(item.date, lang)}</time>
                    <ChevronDown size={16} className="ml-auto group-open/row:rotate-180" />
                  </summary>
                  <div className="mt-4"><Changes item={item} /></div>
                  <a className="mt-4 mb-2 flex w-fit items-center gap-2 text-sm font-semibold text-sky-800 hover:underline" href={releasePaths(item.version).download} referrerPolicy="no-referrer">
                    <Download size={16} /> v{item.version} {ko ? '설치 파일 다운로드' : 'installer'}
                  </a>
                  <Checksum value={item.sha256} />
                </details>
              ))}
            </section>
          )}
          <InstallationGuide />
        </div>
        <div className="mt-10 flex justify-end border-t border-slate-200 pt-5">
          <Link to="/downloads/manage" className="inline-flex items-center gap-1.5 py-2 text-sm text-slate-600 hover:underline">
            <LockKeyhole size={15} />{ko ? '릴리즈 관리' : 'Manage releases'}
          </Link>
        </div>
      </div>
    </div>
  )
}
