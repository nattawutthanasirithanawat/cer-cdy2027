import type { FormEvent, RefObject } from 'react';
import { AlertCircle, CheckCircle2, FolderOpen, RotateCcw, Search } from 'lucide-react';
import type { ProjectItem } from '../types/certificate';

interface SearchSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  nameInputRef: RefObject<HTMLInputElement | null>;
  nameQuery: string;
  selectedProject: string;
  projects: ProjectItem[];
  isSearching: boolean;
  validationError: string;
  searchError: string;
  onNameChange: (value: string) => void;
  onProjectChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
  onScrollToProjects: () => void;
  onClearProjectFilter: () => void;
}

export function SearchSection({
  sectionRef,
  nameInputRef,
  nameQuery,
  selectedProject,
  projects,
  isSearching,
  validationError,
  searchError,
  onNameChange,
  onProjectChange,
  onSubmit,
  onRetry,
  onScrollToProjects,
  onClearProjectFilter,
}: SearchSectionProps) {
  return (
    <section
      id="search-section"
      ref={sectionRef}
      aria-labelledby="search-heading"
      className="scroll-mt-4"
    >
      <div className="rounded-2xl border border-[#CBE0D8] bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E7EFEA]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EF] text-[#073D35]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2
              id="search-heading"
              className="text-xl sm:text-2xl font-bold text-[#073D35]"
            >
              ค้นหาเกียรติบัตร
            </h2>
          </div>
          <span className="text-xs sm:text-sm text-[#4A6860]">
            ค้นหาได้ทั้งจากชื่อ นามสกุล หรือเลือกโครงการที่เข้าร่วม
          </span>
        </div>

        {selectedProject && (
          <div
            aria-live="polite"
            className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#A6D3C3] bg-[#EFF8F4] px-4 py-3 text-sm"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#08785E]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="font-semibold text-[#073D35]">
                  กำลังค้นหาในโครงการ:{' '}
                </span>
                <span className="font-medium text-[#16302A] break-words">
                  {selectedProject}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onScrollToProjects}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#A6D3C3] bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#073D35] transition-colors hover:bg-[#E6F4EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E] whitespace-nowrap"
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>เปลี่ยนโครงการ</span>
              </button>
              <button
                type="button"
                onClick={onClearProjectFilter}
                className="inline-flex items-center gap-1.5 rounded-lg border border-transparent bg-[#08785E]/10 px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#073D35] transition-colors hover:bg-[#08785E]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E] whitespace-nowrap"
              >
                <span>ค้นหาทุกโครงการ</span>
              </button>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="mt-5">
          <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1.35fr_auto] gap-4 items-start">
            <div className="min-w-0">
              <label
                htmlFor="participant-name"
                className="block text-sm font-semibold text-[#16302A] mb-1.5"
              >
                ชื่อ-นามสกุล
              </label>
              <input
                ref={nameInputRef}
                id="participant-name"
                name="name"
                type="text"
                value={nameQuery}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="พิมพ์ชื่อหรือนามสกุล"
                autoComplete="off"
                aria-describedby="name-search-hint"
                aria-invalid={Boolean(validationError)}
                className="w-full min-h-[46px] rounded-xl border border-[#BBD3CA] bg-white px-3.5 py-2.5 text-base text-[#16302A] placeholder:text-[#78938B] transition-colors focus:border-[#08785E] focus:outline-none focus:ring-2 focus:ring-[#08785E]/30"
              />
              <p
                id="name-search-hint"
                className="mt-1.5 text-xs sm:text-[13px] text-[#537068]"
              >
                ตัวอย่างการค้นหา เช่น นายยุวชน ประชาธิปไตย
              </p>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="project-filter"
                className="block text-sm font-semibold text-[#16302A] mb-1.5"
              >
                เลือกโครงการ
              </label>
              <select
                id="project-filter"
                name="project"
                value={selectedProject}
                onChange={(e) => onProjectChange(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-[#BBD3CA] bg-white px-3.5 py-2.5 text-base text-[#16302A] transition-colors focus:border-[#08785E] focus:outline-none focus:ring-2 focus:ring-[#08785E]/30"
              >
                <option value="">ทุกโครงการ</option>
                {projects.map((project) => (
                  <option key={project.name} value={project.name}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:pt-[26px]">
              <button
                type="submit"
                disabled={isSearching}
                className="inline-flex w-full lg:w-auto min-h-[46px] min-w-[136px] items-center justify-center gap-2 rounded-xl bg-[#08785E] px-6 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#073D35] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#073D35] focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isSearching ? 'กำลังค้นหา…' : 'ค้นหา'}</span>
              </button>
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-4 flex items-center gap-2 rounded-xl border border-[#E5B8B8] bg-[#FDF2F2] px-4 py-3 text-sm font-medium text-[#8B2323]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          {searchError && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E5C89A] bg-[#FEF9EC] px-4 py-3 text-sm text-[#6E4909]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{searchError}</span>
              </div>
              <button
                type="button"
                onClick={onRetry}
                disabled={isSearching}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#08785E] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#073D35] disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08785E] whitespace-nowrap self-start sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ลองอีกครั้ง</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
