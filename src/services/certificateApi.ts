import type {
  AppConfig,
  ProjectsLoadResult,
  SearchResponseParsed,
} from '../types/certificate';
import {
  buildAppsScriptUrl,
  normalizeAppConfig,
  parseProjectsResponse,
  parseSearchResponse,
  resolveConfigUrl,
} from '../utils/certificateHelpers';

export async function loadAppConfig(signal?: AbortSignal): Promise<AppConfig> {
  const configUrl = resolveConfigUrl(import.meta.env.BASE_URL || '/');
  const response = await fetch(configUrl, {
    method: 'GET',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new Error(`ไม่สามารถโหลดไฟล์ตั้งค่า config.json ได้ (${response.status})`);
  }

  const rawJson: unknown = await response.json();
  return normalizeAppConfig(rawJson);
}

export async function fetchProjects(
  appsScriptUrl: string,
  signal?: AbortSignal,
): Promise<ProjectsLoadResult> {
  if (!appsScriptUrl) {
    return {
      status: 'network_error',
      projects: [],
      errorMessage: 'ยังไม่ได้กำหนด APPS_SCRIPT_URL ใน public/config.json',
    };
  }

  try {
    const requestUrl = buildAppsScriptUrl(appsScriptUrl, { action: 'projects' });
    const response = await fetch(requestUrl, {
      method: 'GET',
      redirect: 'follow',
      signal,
    });
    const rawText = await response.text();
    return parseProjectsResponse(rawText, response.ok);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    return {
      status: 'network_error',
      projects: [],
      errorMessage: 'ไม่สามารถเชื่อมต่อระบบคลังข้อมูลโครงการได้ กรุณาลองใหม่อีกครั้ง',
    };
  }
}

export async function searchCertificates(
  appsScriptUrl: string,
  name: string,
  project: string,
  signal?: AbortSignal,
): Promise<SearchResponseParsed> {
  if (!appsScriptUrl) {
    return {
      status: 'network_error',
      results: [],
      errorMessage: 'ยังไม่ได้กำหนด APPS_SCRIPT_URL ใน public/config.json',
    };
  }

  try {
    const requestUrl = buildAppsScriptUrl(appsScriptUrl, {
      action: 'search',
      name: name.trim(),
      project: project.trim(),
    });
    const response = await fetch(requestUrl, {
      method: 'GET',
      redirect: 'follow',
      signal,
    });
    const rawText = await response.text();
    return parseSearchResponse(rawText, response.ok);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    return {
      status: 'network_error',
      results: [],
      errorMessage: 'ไม่สามารถเชื่อมต่อระบบค้นหาเกียรติบัตรได้ กรุณาลองใหม่อีกครั้ง',
    };
  }
}
