import { useEffect, useRef, useState } from 'react';
import { Award, FolderSearch, Menu, Search, X } from 'lucide-react';

interface HeaderNavProps {
  siteName: string;
  logoUrl: string;
  bannerUrl: string;
  onNavigateSearch: () => void;
  onNavigateProjects: () => void;
}

export function HeaderNav({
  siteName,
  logoUrl,
  bannerUrl,
  onNavigateSearch,
  onNavigateProjects,
}: HeaderNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setLogoError(false);
  }, [logoUrl]);

  useEffect(() => {
    setBannerError(false);
  }, [bannerUrl]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSelectSearch = () => {
    setMenuOpen(false);
    onNavigateSearch();
  };

  const handleSelectProjects = () => {
    setMenuOpen(false);
    onNavigateProjects();
  };

  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-[#073D35] via-[#075849] to-[#08785E] text-white border-b-4 border-[#E8BF65]">
      {bannerUrl && !bannerError && (
        <img
          src={bannerUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBannerError(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-15 mix-blend-luminosity scale-105"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#073D35]/85 via-[#074F43]/80 to-[#08785E]/90"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="เมนูหลัก"
          className="flex items-center justify-between pt-3 sm:pt-4"
        >
          <span className="text-xs sm:text-sm font-medium tracking-wide text-[#E8BF65] truncate pr-3">
            ยุวชนประชาธิปไตย ภาคกลาง
          </span>

          <div ref={menuContainerRef} className="relative shrink-0">
            <button
              ref={menuButtonRef}
              type="button"
              aria-label={menuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
              aria-expanded={menuOpen}
              aria-controls="main-nav-dropdown"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-[#073D35]/70 text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073D35]"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            {menuOpen && (
              <div
                id="main-nav-dropdown"
                role="menu"
                aria-label="รายการนำทาง"
                className="absolute right-0 mt-2 w-60 origin-top-right rounded-xl border border-[#CBE0D8] bg-white p-1.5 text-[#16302A] shadow-xl z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSelectSearch}
                  className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold text-[#16302A] transition-colors hover:bg-[#E6F4EF] hover:text-[#073D35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E]"
                >
                  <Search className="h-4 w-4 shrink-0 text-[#08785E]" aria-hidden="true" />
                  <span>ค้นหาเกียรติบัตร</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSelectProjects}
                  className="mt-0.5 flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold text-[#16302A] transition-colors hover:bg-[#E6F4EF] hover:text-[#073D35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E]"
                >
                  <FolderSearch className="h-4 w-4 shrink-0 text-[#08785E]" aria-hidden="true" />
                  <span>รายการโครงการต่าง ๆ</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        <div className="flex flex-col items-center text-center pt-2 pb-6 sm:pt-3 sm:pb-8">
          <div className="mb-3 sm:mb-4 flex items-center justify-center">
            {logoUrl && !logoError ? (
              <div className="rounded-2xl bg-white/95 p-2 shadow-md ring-1 ring-[#E8BF65]/60">
                <img
                  src={logoUrl}
                  alt={`ตราสัญลักษณ์ ${siteName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-16 w-auto sm:h-20 md:h-24 max-w-[180px] object-contain"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl border border-[#E8BF65]/70 bg-[#073D35]/90 text-[#E8BF65] shadow-md"
              >
                <Award className="h-9 w-9 sm:h-11 sm:w-11" />
              </div>
            )}
          </div>

          <h1 className="text-[22px] sm:text-[26px] md:text-[31px] font-bold tracking-tight text-white leading-snug max-w-3xl text-balance">
            {siteName}
          </h1>

          <p className="mt-1.5 text-[15px] sm:text-[17px] font-medium text-[#F5ECD5] leading-relaxed max-w-2xl">
            <span className="block sm:inline">ระบบดาวน์โหลดเกียรติบัตร</span>{' '}
            <span className="block sm:inline">กิจกรรมยุวชนประชาธิปไตย ภาคกลาง ประจำปี 2570</span>
          </p>

          <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onNavigateSearch}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#E8BF65] px-5 py-2.5 text-sm sm:text-[15px] font-bold text-[#073D35] shadow-sm transition-colors hover:bg-[#f0cd7d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#073D35] whitespace-nowrap"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>ค้นหาเกียรติบัตร</span>
            </button>

            <button
              type="button"
              onClick={onNavigateProjects}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 text-sm sm:text-[15px] font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073D35] whitespace-nowrap"
            >
              <FolderSearch className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>เลือกโครงการ</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
