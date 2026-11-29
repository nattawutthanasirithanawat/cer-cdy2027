import type { RefObject } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Folder,
  FolderOpen,
  RotateCcw,
} from 'lucide-react';
import type { ProjectItem, ProjectsLoadStatus } from '../types/certificate';
import { splitProjectCode } from '../utils/certificateHelpers';

interface ProjectsSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  status: ProjectsLoadStatus;
  projects: ProjectItem[];
  selectedProject: string;
  errorMessage?: string;
  onSelectProject: (projectName: string) => void;
  onRetry: () => void;
}

export function ProjectsSection({
  sectionRef,
  status,
  projects,
  selectedProject,
  errorMessage,
  onSelectProject,
  onRetry,
}: ProjectsSectionProps) {
  const isErrorState =
    status === 'api_error' || status === 'html_login' || status === 'network_error';

  return (
    <section
      id="projects-section"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="scroll-mt-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div className="flex items-start gap-3 min-w-0">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EF] text-[#073D35] border border-[#CBE0D8]">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="projects-heading"
              className="text-xl sm:text-2xl font-bold text-[#073D35] leading-snug"
            >
              โครงการทั้งหมดที่เปิดให้ดาวน์โหลดเกียรติบัตร
            </h2>
            <p className="mt-1 text-sm text-[#4A6860]">
              เลือกโครงการ แล้วพิมพ์ชื่อเพื่อค้นหาเกียรติบัตรของคุณ
            </p>
          </div>
        </div>

        {(status === 'loaded_with_items' || status === 'loaded_empty') && (
          <div className="inline-flex items-center self-start sm:self-auto rounded-lg border border-[#E8BF65]/80 bg-[#FBF1D4] px-3 py-1.5 text-xs sm:text-sm font-bold text-[#5C4308] tabular-nums whitespace-nowrap shrink-0">
            {projects.length} โครงการในระบบ
          </div>
        )}
      </div>

      {status === 'loading' && (
        <div
          aria-busy="true"
          aria-label="กำลังโหลดรายชื่อโครงการ"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="rounded-2xl border border-[#DCEAE4] bg-white p-5 shadow-sm animate-pulse"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="h-6 w-28 rounded-lg bg-[#E6F4EF]" />
                <div className="h-6 w-16 rounded-lg bg-[#FBF1D4]" />
              </div>
              <div className="mt-4 h-5 w-4/5 rounded bg-[#EAF1EE]" />
              <div className="mt-2 h-5 w-3/5 rounded bg-[#EAF1EE]" />
              <div className="mt-6 pt-3 border-t border-[#EDF3F0] flex justify-between">
                <div className="h-4 w-28 rounded bg-[#EAF1EE]" />
                <div className="h-4 w-24 rounded bg-[#EAF1EE]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {status === 'loaded_empty' && (
        <div className="rounded-2xl border border-[#CBE0D8] bg-white p-8 text-center shadow-sm">
          <Folder className="mx-auto h-9 w-9 text-[#537068]" aria-hidden="true" />
          <p className="mt-2.5 text-base font-semibold text-[#16302A]">
            ยังไม่มีโครงการในระบบ
          </p>
        </div>
      )}

      {isErrorState && (
        <div
          role="alert"
          className="rounded-2xl border border-[#E5C89A] bg-white p-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#16302A]">
                  โหลดรายชื่อโครงการไม่สำเร็จ
                </h3>
                <p className="mt-1 text-sm text-[#4A6860] break-words">
                  {errorMessage ||
                    'ไม่สามารถดึงรายชื่อโครงการจากคลังเกียรติบัตรได้ในขณะนี้'}
                </p>
                <p className="mt-1 text-xs text-[#6A847C]">
                  คุณยังสามารถกรอกชื่อเพื่อค้นหาจากทุกโครงการในแบบฟอร์มด้านบนได้
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#08785E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#073D35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E] whitespace-nowrap self-start sm:self-auto shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>ลองใหม่</span>
            </button>
          </div>
        </div>
      )}

      {status === 'loaded_with_items' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => {
            const { code, displayTitle } = splitProjectCode(project.name);
            const isSelected = selectedProject === project.name;
            const hasKnownCertCount = project.certificateCount !== null;
            const hasKnownPdfCount = project.pdfCount !== null;

            return (
              <button
                key={project.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectProject(project.name)}
                className={`group flex h-full w-full flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E] focus-visible:ring-offset-2 ${
                  isSelected
                    ? 'border-[#08785E] ring-2 ring-[#08785E]/25 bg-[#F2FBF7] shadow-md'
                    : 'border-[#CBE0D8] bg-white shadow-sm hover:border-[#08785E]/70 hover:shadow-md'
                }`}
              >
                <div className="w-full min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {code ? (
                        <span className="inline-flex items-center rounded-lg bg-[#E6F4EF] px-2.5 py-1 text-xs font-bold text-[#075E4B] tracking-wide break-all">
                          {code}
                        </span>
                      ) : (
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F4EF] text-[#075E4B]">
                          <Folder className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSelected && (
                        <span
                          aria-label="เลือกโครงการนี้แล้ว"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#08785E] px-2 py-1 text-xs font-bold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>เลือกแล้ว</span>
                        </span>
                      )}

                      {hasKnownCertCount && (
                        <span className="inline-flex items-center rounded-lg bg-[#FBF1D4] px-2.5 py-1 text-xs font-bold text-[#5C4308] tabular-nums whitespace-nowrap">
                          {project.certificateCount} ฉบับ
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-3.5 text-[16px] font-semibold leading-relaxed text-[#16302A] break-words">
                    {displayTitle}
                  </h3>
                </div>

                <div className="mt-5 w-full pt-3 border-t border-[#E7EFEA] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
                  {hasKnownPdfCount ? (
                    <span
                      className={
                        (project.pdfCount ?? 0) > 0
                          ? 'font-medium text-[#3D5D54] tabular-nums'
                          : 'font-medium text-[#8C6210]'
                      }
                    >
                      {(project.pdfCount ?? 0) > 0
                        ? `มีลิงก์ PDF จำนวน ${project.pdfCount} ฉบับ`
                        : 'รอไฟล์ PDF'}
                    </span>
                  ) : (
                    <span className="text-[#4A6860]">คลิกเพื่อเลือกโครงการ</span>
                  )}

                  <span className="font-bold text-[#08785E] group-hover:text-[#073D35] whitespace-nowrap">
                    ค้นหาในโครงการนี้ →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
