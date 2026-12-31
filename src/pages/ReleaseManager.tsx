import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CheckCircle2, FileUp, LockKeyhole, RefreshCw } from 'lucide-react'
import SEO from '../components/SEO'
import { useLanguage } from '../i18n/LanguageContext'
import DownloadHero from '../downloads/DownloadHero'
import FeedStatus from '../downloads/FeedStatus'
import { compareVersions, releasePaths, releasesUrl } from '../downloads/catalog.mjs'
import { inspectInstaller, prepareRelease } from '../downloads/publication.mjs'
import { useReleases, releaseDate } from '../downloads/useReleases'

type Installer = Awaited<ReturnType<typeof inspectInstaller>>
const issues: Record<string, [string, string]> = {
  name: ['JM-process-setup-버전.exe 형식의 설치 파일을 선택하세요.', 'Choose a file named JM-process-setup-x.y.z.exe.'],
  size: ['1~250 MiB 크기의 설치 파일을 선택하세요.', 'Select an installer between 1 and 250 MiB.'],
  format: ['Windows 실행 파일 형식을 확인할 수 없습니다.', 'This file does not have a Windows executable header.'],
  read: ['파일을 읽지 못했습니다. 파일과 브라우저 환경을 확인하세요.', 'Unable to read the file. Check your file and browser.'],
  required: ['공개할 변경 사항을 한 줄 이상 입력하세요.', 'Enter at least one public release note.'],
  long: ['변경 사항을 줄여 주세요. 언어별 최대 12줄, 한 줄당 최대 320자입니다.', 'Shorten the notes. Use up to 12 lines per language and 320 characters per line.'],
  duplicate: ['이미 게시된 버전입니다. 아래 목록에서 변경 내역을 수정할 수 있습니다.', 'Already published. Edit the release notes from the list below.'],
  older: ['최신 버전보다 높은 버전의 설치 파일을 선택하세요.', 'Select an installer with a higher version number.'],
  unavailable: ['게시 이력을 확인한 후 다시 시도하세요.', 'Refresh the release history before continuing.'],
}

function publication(file: Installer | undefined, korean: string, english: string, versions: string[], ready: boolean) {
  if (!file) return {}
  if (!ready) return { issue: 'unavailable' }
  if (versions.includes(file.version)) return { issue: 'duplicate' }
  if (versions.length && compareVersions(file.version, versions[0]) < 0) return { issue: 'older' }
  try {
    return { url: prepareRelease(file, korean, english) }
  } catch (error) {
    return { issue: error instanceof Error ? error.message : 'read' }
  }
}

export default function ReleaseManager() {
  const { lang } = useLanguage()
  const ko = lang === 'ko'
  const title = ko ? '릴리즈 관리' : 'Manage releases'
  const { items, status, retry } = useReleases()
  const [file, setFile] = useState<Installer>()
  const [busy, setBusy] = useState(false)
  const [fileError, setFileError] = useState('')
  const [korean, setKorean] = useState('')
  const [english, setEnglish] = useState('')
  const { url, issue } = publication(file, korean, english, items.map(item => item.version), status === 'ready')
  const problem = fileError || issue

  async function choose(candidate?: File) {
    if (!candidate || busy) return
    setBusy(true)
    setFileError('')
    setFile(undefined)
    try {
      setFile(await inspectInstaller(candidate))
    } catch (error) {
      setFileError(error instanceof Error && Object.hasOwn(issues, error.message) ? error.message : 'read')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-slate-50 text-slate-900 [word-break:keep-all]">
      <SEO title={title} path="/downloads/manage" />
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>
      <DownloadHero title={title}>
        <Link className="inline-flex items-center gap-2 hover:underline" to="/downloads">
          <ArrowLeft size={16} /> {ko ? '다운로드 센터로 돌아가기' : 'Back to downloads'}
        </Link>
      </DownloadHero>
      <div className="relative mx-auto -mt-14 max-w-6xl px-5 pb-16 sm:px-9">
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <LockKeyhole size={21} className="mt-0.5 shrink-0 text-sky-800" />
          <div>
            <h2 className="font-bold">{ko ? '게시와 수정은 홈페이지 저장소 권한이 있는 담당자만 할 수 있습니다.' : 'Only website repository maintainers can publish or edit releases.'}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{ko
              ? '여기서 설치 파일을 선택하면 브라우저 안에서 버전과 SHA-256을 확인합니다. 파일은 전송되지 않습니다. 공개할 변경 사항만 입력하고 GitHub에서 같은 파일을 첨부해 게시하세요.'
              : 'Your browser checks the version and SHA-256 locally. No file is uploaded here. Enter only public notes, then attach the same installer and publish on GitHub.'}</p>
          </div>
        </div>
        <div className="mt-9 grid gap-10 lg:grid-cols-[1.45fr_1fr]">
          <section>
            <h2 className="text-2xl font-bold">{ko ? '새 버전 준비' : 'Prepare a release'}</h2>
            <label className="mt-5 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-3 py-7 text-center hover:border-sky-600 focus-within:ring-2 focus-within:ring-sky-600"
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); void choose(e.dataTransfer.files[0]) }}>
              <input className="sr-only" type="file" accept=".exe" disabled={busy}
                onChange={e => { void choose(e.target.files?.[0]); e.target.value = '' }} />
              <FileUp className="text-sky-800" size={25} />
              <span className="font-bold">{busy ? (ko ? '파일 확인 중…' : 'Checking file…') : (ko ? '설치 파일 선택 또는 끌어놓기' : 'Choose or drop the installer')}</span>
              <span className="text-sm break-all text-slate-600">JM-process-setup-x.y.z.exe</span>
            </label>
            <div aria-live="polite">
              {file && (
                <div className="mt-4 rounded-xl bg-sky-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-sky-900"><CheckCircle2 className="shrink-0" size={17} /><span className="break-all">{releasePaths(file.version).filename} · {(file.size / 1e6).toFixed(1)} MB</span></p>
                  <p className="mt-2 font-mono text-xs break-all text-slate-700 select-all">SHA-256 {file.sha256}</p>
                </div>
              )}
            </div>
            <div className="mt-6 grid gap-4">
              {(['ko', 'en'] as const).map(language => (
                <label key={language} className="font-semibold">
                  {language === 'ko' ? (ko ? '변경 사항 · 한국어' : 'Release notes · Korean') : (ko ? '변경 사항 · 영어' : 'Release notes · English')}
                  <textarea value={language === 'ko' ? korean : english}
                    onChange={e => (language === 'ko' ? setKorean : setEnglish)(e.target.value)}
                    className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3 text-[15px] leading-6 font-normal focus:outline-2 focus:outline-sky-600"
                    placeholder={ko ? '한 줄에 한 가지씩 입력하세요.' : 'One change per line.'} rows={3} />
                </label>
              ))}
            </div>
            {problem && <p role="alert" className="mt-3 text-sm font-semibold text-amber-900">{(issues[problem] ?? issues.read)[ko ? 0 : 1]}</p>}
            <p className="mt-5 text-sm leading-6 text-slate-600">{ko
              ? 'GitHub 화면에서 태그와 변경 사항을 확인한 뒤, 설치 파일 한 개를 첨부하고 Publish release를 누르세요. 초안과 시험판은 다운로드 센터에 표시되지 않습니다.'
              : 'On GitHub, review the tag and notes, attach the installer only, then select Publish release. Drafts and pre-releases stay out of the download center.'}</p>
            <a href={url} aria-disabled={!url} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0969ac] px-6 py-3.5 font-bold text-white hover:bg-[#064f83] aria-disabled:cursor-not-allowed aria-disabled:bg-slate-500">
              {ko ? 'GitHub에서 게시 마무리' : 'Finish on GitHub'} <ArrowUpRight size={18} />
            </a>
          </section>
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold">{ko ? '게시 이력' : 'Published releases'}</h2>
              <button type="button" className="flex cursor-pointer items-center gap-1.5 py-2 text-sm text-sky-900" onClick={retry} disabled={status === 'loading'}>
                <RefreshCw size={15} />{ko ? '새로고침' : 'Refresh'}
              </button>
            </div>
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-5">
              {!items.length && <FeedStatus status={status} retry={retry} />}
              {items.map(item => (
                <div key={item.version} className="flex flex-wrap items-center justify-between gap-3 py-5">
                  <div>
                    <strong>v{item.version}</strong>
                    <p className="mt-1 text-sm text-slate-600">{releaseDate(item.date, lang)} · {(item.size / 1e6).toFixed(1)} MB</p>
                  </div>
                  <a className="flex items-center gap-1 text-sm font-bold text-sky-800 hover:underline" target="_blank" rel="noopener noreferrer" href={releasePaths(item.version).edit}>
                    {ko ? '수정' : 'Edit'} <ArrowUpRight size={16} />
                  </a>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-600">{ko
              ? '게시한 버전 중 번호가 가장 높은 버전을 먼저 표시합니다. 변경 후 반영까지 약 1분 걸릴 수 있습니다.'
              : 'The highest published version is shown first. Allow about a minute for changes to appear.'}</p>
            <a className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-sky-800 hover:underline" href={releasesUrl} target="_blank" rel="noopener noreferrer">
              {ko ? 'GitHub에서 전체 릴리즈 관리' : 'Manage all releases on GitHub'} <ArrowUpRight size={17} />
            </a>
          </section>
        </div>
      </div>
    </div>
  )
}
