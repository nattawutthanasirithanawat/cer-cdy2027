import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { HeaderNav } from './components/HeaderNav';
import { ProjectsSection } from './components/ProjectsSection';
import { ResultsSection } from './components/ResultsSection';
import { SearchSection } from './components/SearchSection';
import {
  fetchProjects,
  loadAppConfig,
  searchCertificates,
} from './services/certificateApi';
import type {
  AppConfig,
  CertificateRecord,
  ProjectItem,
  ProjectsLoadStatus,
  SearchStatus,
} from './types/certificate';

const FALLBACK_CONFIG: AppConfig = {
  SITE_NAME: 'CERTIFICATE CENTRAL DYOUTH 2027',
  LOGO_URL: '',
  BANNER_URL: '',
  APPS_SCRIPT_URL: '',
  FACEBOOK_URL: '',
};

export default function App() {
  const [config, setConfig] = useState<AppConfig>(FALLBACK_CONFIG);
  const [configError, setConfigError] = useState<string>('');

  const [projectsStatus, setProjectsStatus] =
    useState<ProjectsLoadStatus>('loading');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projectsError, setProjectsError] = useState<string>('');

  const [nameQuery, setNameQuery] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle');
  const [searchResults, setSearchResults] = useState<CertificateRecord[]>([]);
  const [searchError, setSearchError] = useState<string>('');
  const [lastSearchedName, setLastSearchedName] = useState<string>('');
  const [lastSearchedProject, setLastSearchedProject] = useState<string>('');

  const searchSectionRef = useRef<HTMLElement>(null);
  const projectsSectionRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const searchSeqRef = useRef<number>(0);
  const searchAbortRef = useRef<AbortController | null>(null);
  const projectsSeqRef = useRef<number>(0);
  const projectsAbortRef = useRef<AbortController | null>(null);

  const loadProjectsWithUrl = useCallback(async (appsScriptUrl: string) => {
    projectsAbortRef.current?.abort();
    const controller = new AbortController();
    projectsAbortRef.current = controller;
    const seq = ++projectsSeqRef.current;

    setProjectsStatus('loading');
    setProjectsError('');

    try {
      const outcome = await fetchProjects(appsScriptUrl, controller.signal);
      if (seq !== projectsSeqRef.current) {
        return;
      }
      setProjectsStatus(outcome.status);
      setProjects(outcome.projects);
      setProjectsError(outcome.errorMessage || '');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      if (seq !== projectsSeqRef.current) {
        return;
      }
      setProjectsStatus('network_error');
      setProjects([]);
      setProjectsError('ไม่สามารถโหลดรายชื่อโครงการได้ในขณะนี้');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadAppConfig(controller.signal)
      .then((loadedConfig) => {
        setConfig(loadedConfig);
        setConfigError('');
        void loadProjectsWithUrl(loadedConfig.APPS_SCRIPT_URL);
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setConfigError('ไม่สามารถโหลดไฟล์ตั้งค่า public/config.json ได้');
        setProjectsStatus('network_error');
        setProjectsError('ไม่สามารถโหลดไฟล์ตั้งค่าของเว็บไซต์ได้');
      });

    return () => {
      controller.abort();
      projectsAbortRef.current?.abort();
      searchAbortRef.current?.abort();
    };
  }, [loadProjectsWithUrl]);

  const scrollToSearchAndFocus = useCallback(() => {
    searchSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 180);
  }, []);

  const scrollToProjects = useCallback(() => {
    projectsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const resetSearchResultsState = useCallback(() => {
    searchAbortRef.current?.abort();
    searchSeqRef.current += 1;
    setSearchStatus('idle');
    setSearchResults([]);
    setSearchError('');
    setValidationError('');
  }, []);

  const executeSearch = useCallback(
    async (queryToRun: string, projectToRun: string) => {
      const trimmedName = queryToRun.trim();
      if (!trimmedName) {
        setValidationError('กรุณากรอกชื่อหรือนามสกุลที่ต้องการค้นหา');
        return;
      }

      if (!config.APPS_SCRIPT_URL) {
        setSearchError(
          configError || 'ระบบยังไม่พร้อมเชื่อมต่อ Google Apps Script กรุณาลองใหม่',
        );
        return;
      }

      setValidationError('');
      setSearchError('');
      setSearchStatus('loading');
      setLastSearchedName(trimmedName);
      setLastSearchedProject(projectToRun.trim());

      searchAbortRef.current?.abort();
      const controller = new AbortController();
      searchAbortRef.current = controller;
      const seq = ++searchSeqRef.current;

      try {
        const parsed = await searchCertificates(
          config.APPS_SCRIPT_URL,
          trimmedName,
          projectToRun,
          controller.signal,
        );

        if (seq !== searchSeqRef.current) {
          return;
        }

        if (parsed.status === 'success' || parsed.status === 'empty') {
          setSearchStatus(parsed.status);
          setSearchResults(parsed.results);
          setSearchError('');
        } else {
          setSearchStatus('idle');
          setSearchResults([]);
          setSearchError(
            parsed.errorMessage || 'ไม่สามารถค้นหาเกียรติบัตรได้ในขณะนี้',
          );
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        if (seq !== searchSeqRef.current) {
          return;
        }
        setSearchStatus('idle');
        setSearchResults([]);
        setSearchError('ไม่สามารถเชื่อมต่อระบบค้นหาเกียรติบัตรได้ กรุณาลองใหม่อีกครั้ง');
      }
    },
    [config.APPS_SCRIPT_URL, configError],
  );

  const handleNameChange = useCallback((value: string) => {
    setNameQuery(value);
    if (value.trim()) {
      setValidationError('');
    }
  }, []);

  const handleProjectChange = useCallback(
    (projectName: string) => {
      setSelectedProject(projectName);
      resetSearchResultsState();
    },
    [resetSearchResultsState],
  );

  const handleSelectProjectCard = useCallback(
    (projectName: string) => {
      setSelectedProject(projectName);
      resetSearchResultsState();
      scrollToSearchAndFocus();
    },
    [resetSearchResultsState, scrollToSearchAndFocus],
  );

  const handleClearProjectFilter = useCallback(() => {
    setSelectedProject('');
    resetSearchResultsState();
  }, [resetSearchResultsState]);

  const handleSearchSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (searchStatus === 'loading') {
        return;
      }
      void executeSearch(nameQuery, selectedProject);
    },
    [executeSearch, nameQuery, searchStatus, selectedProject],
  );

  const handleRetrySearch = useCallback(() => {
    if (searchStatus === 'loading') {
      return;
    }
    void executeSearch(nameQuery, selectedProject);
  }, [executeSearch, nameQuery, searchStatus, selectedProject]);

  const handleSelectAllProjectsAndSearch = useCallback(() => {
    setSelectedProject('');
    void executeSearch(nameQuery, '');
  }, [executeSearch, nameQuery]);

  const handleRetryProjects = useCallback(() => {
    if (config.APPS_SCRIPT_URL) {
      void loadProjectsWithUrl(config.APPS_SCRIPT_URL);
      return;
    }
    loadAppConfig()
      .then((loadedConfig) => {
        setConfig(loadedConfig);
        setConfigError('');
        void loadProjectsWithUrl(loadedConfig.APPS_SCRIPT_URL);
      })
      .catch(() => {
        setProjectsStatus('network_error');
        setProjectsError('ไม่สามารถโหลดไฟล์ตั้งค่าของเว็บไซต์ได้');
      });
  }, [config.APPS_SCRIPT_URL, loadProjectsWithUrl]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F1] text-[#16302A]">
      <HeaderNav
        siteName={config.SITE_NAME}
        logoUrl={config.LOGO_URL}
        bannerUrl={config.BANNER_URL}
        onNavigateSearch={scrollToSearchAndFocus}
        onNavigateProjects={scrollToProjects}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-8 sm:space-y-10">
        <SearchSection
          sectionRef={searchSectionRef}
          nameInputRef={nameInputRef}
          nameQuery={nameQuery}
          selectedProject={selectedProject}
          projects={projects}
          isSearching={searchStatus === 'loading'}
          validationError={validationError}
          searchError={searchError}
          onNameChange={handleNameChange}
          onProjectChange={handleProjectChange}
          onSubmit={handleSearchSubmit}
          onRetry={handleRetrySearch}
          onScrollToProjects={scrollToProjects}
          onClearProjectFilter={handleClearProjectFilter}
        />

        <ResultsSection
          status={searchStatus}
          results={searchResults}
          lastSearchedName={lastSearchedName}
          lastSearchedProject={lastSearchedProject}
          onSelectAllProjectsAndSearch={handleSelectAllProjectsAndSearch}
        />

        <ProjectsSection
          sectionRef={projectsSectionRef}
          status={projectsStatus}
          projects={projects}
          selectedProject={selectedProject}
          errorMessage={projectsError}
          onSelectProject={handleSelectProjectCard}
          onRetry={handleRetryProjects}
        />
      </main>

      <Footer facebookUrl={config.FACEBOOK_URL} />
    </div>
  );
}
