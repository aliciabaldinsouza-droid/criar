import { useLanguage } from './LanguageProvider'
import LanguageSwitcher from './LanguageSwitcher'
import Sidebar from './ui/Sidebar'
import Topbar from './ui/Topbar'

export default function Layout({ children, right }) {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <div className="flex-1 p-6" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
          <div style={{ minHeight: 400 }}>{children}</div>
          <aside style={{ width: 340 }}>
            {right || (
              <div className="soft-card p-4">
                <h4 className="font-semibold">Painel</h4>
                <div className="text-sm" style={{ color: 'var(--muted)' }}>Propriedades do item selecionado</div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
