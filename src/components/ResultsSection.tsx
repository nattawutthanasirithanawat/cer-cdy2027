import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  FileWarning,
  SearchX,
  User,
} from 'lucide-react';
import type { CertificateRecord, SearchStatus } from '../types/certificate';
import { resolvePdfLinks } from '../utils/certificateHelpers';

interface ResultsSectionProps {
  status: SearchStatus;
  results: CertificateRecord[];
  lastSearchedName: string;
  lastSearchedProject: string;
  onSelectAllProjectsAndSearch: () => void;
}

interface LazyPdfPreviewProps {
  previewUrl: string;
  title: string;
  openUrl: string;
}

function LazyPdfPreview({ previewUrl, title, openUrl }: LazyPdfPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setIframeLoaded(false);
  }, [previewUrl]);

  useEffect(() => {
    if (shouldLoad) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const el = containerRef.current;
    if (!el) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '240px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} className="mt-4">
      <div className="relative overflow-hidden rounded-xl border border-[#CBE0D8] bg-[#F3F7F5]">
        {!iframeLoaded && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-[#4A6860] px-4 text-center">
            <FileText className="h-8 w-8 text-[#08785E]" aria-hidden="true" />
            <span>
              {shouldLoad
                ? 'กำลังโหลดตัวอย่างเกียรติบัตร…'
                : 'กำลังเตรียมตัวอย่างเกียรติบัตร…'}
            </span>
          </div>
        )}
        {shouldLoad ? (
          <iframe
            src={previewUrl}
            title={title}
            loading="lazy"
            onLoad={() => setIframeLoaded(true)}
            className="relative z-10 block w-full h-[240px] sm:h-[340px] md:h-[390px] border-0 bg-transparent"
            allow="autoplay"
          />
        ) : (
          <div className="h-[240px] sm:h-[340px] md:h-[390px]" aria-hidden="true" />
        )}
      </div>
      <p className="mt-2 text-xs text-[#537068]">
        หากหน้าต่างแสดงตัวอย่างไม่สามารถโหลดได้จากข้อจำกัดของเบราว์เซอร์ สามารถกด{' '}
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#08785E] underline underline-offset-2 hover:text-[#073D35]"
        >
          เปิดไฟล์ในแท็บใหม่
        </a>
      </p>
    </div>
  );
}

export function ResultsSection({
  status,
  results,
  lastSearchedName,
  lastSearchedProject,
  onSelectAllProjectsAndSearch,
}: ResultsSectionProps) {
  if (status === 'idle') {
    return null;
  }

  if (status === 'loading') {
    return (
      <section
        aria-label="กำลังค้นหาเกียรติบัตร"
        aria-live="polite"
        className="rounded-2xl border border-[#CBE0D8] bg-white p-6 text-center shadow-sm"
      >
        <p className="text-base font-semibold text-[#073D35]">
          กำลังค้นหาเกียรติบัตรจากคลังข้อมูล…
        </p>
        <p className="mt-1 text-sm text-[#537068]">
          กรุณารอสักครู่ ระบบกำลังตรวจสอบข้อมูลใน Google Sheets
        </p>
      </section>
    );
  }

  if (status === 'empty') {
    return (
      <section
        aria-label="ผลการค้นหา"
        aria-live="polite"
        className="rounded-2xl border border-[#CBE0D8] bg-white p-6 sm:p-8 text-center shadow-sm"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF1D4] text-[#7A590C]">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-3 text-lg sm:text-xl font-bold text-[#16302A]">
          ไม่พบเกียรติบัตรที่ตรงกับการค้นหา
        </h3>
        <p className="mt-1.5 text-sm text-[#4A6860] max-w-xl mx-auto leading-relaxed">
          ไม่พบข้อมูลสำหรับ “{lastSearchedName}”
          {lastSearchedProject ? ` ในโครงการ ${lastSearchedProject}` : ''} กรุณาลองค้นหาด้วยนามสกุลเพียงอย่างเดียว พิมพ์ชื่อโดยไม่ใส่คำนำหน้า หรือเลือกค้นหาจากทุกโครงการ
        </p>
        {lastSearchedProject && (
          <div className="mt-4">
            <button
              type="button"
              onClick={onSelectAllProjectsAndSearch}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#08785E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#073D35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E]"
            >
              ค้นหาในทุกโครงการ
            </button>
          </div>
        )}
      </section>
    );
  }

  if (status !== 'success') {
    return null;
  }

  return (
    <section aria-labelledby="results-heading" aria-live="polite" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3
          id="results-heading"
          className="text-lg sm:text-xl font-bold text-[#073D35]"
        >
          พบเกียรติบัตรทั้งหมด{' '}
          <span className="tabular-nums text-[#08785E]">{results.length}</span> ฉบับ
        </h3>
        {lastSearchedName && (
          <span className="text-xs sm:text-sm text-[#4A6860]">
            คำค้นหา: “{lastSearchedName}”
          </span>
        )}
      </div>

      <div className="space-y-5">
        {results.map((item, idx) => {
          const pdfLinks = resolvePdfLinks(item.pdfUrl);
          const itemKey = `${item.certificateNo}-${item.activity}-${idx}`;

          return (
            <article
              key={itemKey}
              className="rounded-2xl border border-[#CBE0D8] bg-white p-5 sm:p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 pb-4 border-b border-[#E7EFEA]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-lg bg-[#E6F4EF] px-2.5 py-1 text-xs sm:text-sm font-bold text-[#075E4B] tabular-nums">
                    เลขที่ {item.certificateNo || '-'}
                  </span>
                  {item.type && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBF1D4] px-2.5 py-1 text-xs sm:text-sm font-semibold text-[#5C4308]">
                      <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>ประเภท: {item.type}</span>
                    </span>
                  )}
                </div>

                <h4 className="flex items-start gap-2 text-lg sm:text-xl font-bold text-[#16302A]">
                  <User className="mt-1 h-5 w-5 shrink-0 text-[#08785E]" aria-hidden="true" />
                  <span className="break-words">{item.fullName}</span>
                </h4>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#2D4B43]">
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-[#537068]">กิจกรรม</dt>
                    <dd className="mt-0.5 font-medium text-[#16302A] break-words">
                      {item.activity || '-'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-[#537068]">วันที่</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[#16302A]">
                      <Calendar className="h-4 w-4 shrink-0 text-[#08785E]" aria-hidden="true" />
                      <span>{item.date || '-'}</span>
                    </dd>
                  </div>
                </dl>
              </div>

              {pdfLinks.isValid ? (
                <>
                  <LazyPdfPreview
                    previewUrl={pdfLinks.previewUrl}
                    title={`ตัวอย่างเกียรติบัตรของ ${item.fullName} (${item.activity})`}
                    openUrl={pdfLinks.openUrl}
                  />

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={pdfLinks.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#08785E] px-5 py-2.5 text-sm sm:text-base font-bold text-white shadow-sm transition-colors hover:bg-[#073D35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#073D35] focus-visible:ring-offset-2 whitespace-nowrap"
                    >
                      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>ดาวน์โหลดเกียรติบัตร</span>
                    </a>

                    <a
                      href={pdfLinks.openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#BBD3CA] bg-white px-4 py-2.5 text-sm font-semibold text-[#073D35] transition-colors hover:bg-[#E6F4EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E] whitespace-nowrap"
                    >
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>เปิดไฟล์ในแท็บใหม่</span>
                    </a>
                  </div>
                </>
              ) : (
                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#E5C89A] bg-[#FEF9EC] px-4 py-3 text-sm font-medium text-[#6E4909]">
                  <FileWarning className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>ยังไม่มีไฟล์เกียรติบัตรสำหรับรายการนี้</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
