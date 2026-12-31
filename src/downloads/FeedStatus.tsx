import { ArrowUpRight, LoaderCircle, RefreshCw } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { releasesUrl } from './catalog.mjs'

export default function FeedStatus({ status, retry }: { status: 'loading' | 'error' | 'ready', retry: () => void }) {
  const ko = useLanguage().lang === 'ko'
  if (status === 'loading') return (
    <p className="flex min-h-36 items-center justify-center gap-3 text-slate-600" role="status">
      <LoaderCircle className="animate-spin" size={20} />{ko ? '최신 버전을 확인하고 있습니다.' : 'Checking for releases…'}
    </p>
  )
  return (
    <div className="py-8 text-center" role="status">
      <p className="font-semibold text-slate-800">{status === 'error'
        ? (ko ? '지금은 버전 목록을 불러올 수 없습니다.' : 'The list of releases is temporarily unavailable.')
        : (ko ? '현재 공개된 설치 파일이 없습니다.' : 'No installers are currently published.')}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-5 text-sm font-semibold text-sky-800">
        <button onClick={retry} className="flex cursor-pointer items-center gap-2 hover:underline">
          <RefreshCw size={16} />{ko ? '다시 확인' : 'Retry'}
        </button>
        {status === 'error' && (
          <a className="flex items-center gap-1 hover:underline" target="_blank" rel="noopener noreferrer" href={releasesUrl}>
            {ko ? '공식 릴리즈 확인' : 'Official releases'}<ArrowUpRight size={17} />
          </a>
        )}
      </div>
    </div>
  )
}
