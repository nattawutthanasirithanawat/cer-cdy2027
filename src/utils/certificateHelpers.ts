import type {
  AppConfig,
  CertificateRecord,
  ProjectItem,
  ProjectsLoadResult,
  ResolvedPdfLinks,
  SearchResponseParsed,
} from '../types/certificate';

export function resolveConfigUrl(baseUrl: string = '/'): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}config.json`;
}

export function buildAppsScriptUrl(
  baseUrl: string,
  params: Record<string, string | undefined>,
): string {
  const url = new URL(baseUrl);
  const searchParams = new URLSearchParams(url.search);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      searchParams.set(key, value);
    }
  }

  url.search = searchParams.toString();
  return url.toString();
}

export function splitProjectCode(fullName: string): {
  code: string | null;
  displayTitle: string;
} {
  const trimmed = (fullName || '').trim();
  const match = trimmed.match(/^([A-Za-z]{2,12}\d{2,6}(?:-\d{2,4})?)\s*[:：\-–]\s*(.+)$/);

  if (!match) {
    return {
      code: null,
      displayTitle: trimmed,
    };
  }

  return {
    code: match[1].trim(),
    displayTitle: match[2].trim(),
  };
}

export function resolvePdfLinks(rawUrl: string): ResolvedPdfLinks {
  const trimmed = (rawUrl || '').trim();
  if (!/^https?:\/\/\S+$/i.test(trimmed)) {
    return {
      isValid: false,
      isGoogleDrive: false,
      fileId: null,
      previewUrl: '',
      downloadUrl: '',
      openUrl: '',
    };
  }

  try {
    const parsed = new URL(trimmed);
    const hostname = parsed.hostname.toLowerCase();
    const isDriveHost =
      hostname === 'drive.google.com' ||
      hostname === 'docs.google.com' ||
      hostname.endsWith('.drive.google.com');

    if (isDriveHost) {
      let fileId: string | null = null;
      const pathMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/i);
      if (pathMatch && pathMatch[1]) {
        fileId = pathMatch[1];
      } else {
        const queryId = parsed.searchParams.get('id');
        if (queryId) {
          fileId = queryId.trim();
        }
      }

      if (fileId) {
        const resourceKey = parsed.searchParams.get('resourcekey');
        const rkQuery = resourceKey
          ? `resourcekey=${encodeURIComponent(resourceKey)}`
          : '';

        const previewUrl = rkQuery
          ? `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview?${rkQuery}`
          : `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;

        const downloadUrl = rkQuery
          ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}&${rkQuery}`
          : `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;

        const openUrl = rkQuery
          ? `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view?${rkQuery}`
          : `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view`;

        return {
          isValid: true,
          isGoogleDrive: true,
          fileId,
          previewUrl,
          downloadUrl,
          openUrl,
        };
      }
    }

    return {
      isValid: true,
      isGoogleDrive: false,
      fileId: null,
      previewUrl: trimmed,
      downloadUrl: trimmed,
      openUrl: trimmed,
    };
  } catch {
    return {
      isValid: false,
      isGoogleDrive: false,
      fileId: null,
      previewUrl: '',
      downloadUrl: '',
      openUrl: '',
    };
  }
}

export function looksLikeHtmlResponse(rawText: string): boolean {
  const trimmed = (rawText || '').trim().toLowerCase();
  return (
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<head') ||
    trimmed.startsWith('<body') ||
    trimmed.includes('accounts.google.com')
  );
}

export function parseProjectsResponse(
  rawText: string,
  httpOk: boolean,
): ProjectsLoadResult {
  if (!httpOk) {
    return {
      status: 'network_error',
      projects: [],
      errorMessage: 'ไม่สามารถเชื่อมต่อระบบคลังข้อมูลโครงการได้ในขณะนี้',
    };
  }

  if (looksLikeHtmlResponse(rawText)) {
    return {
      status: 'html_login',
      projects: [],
      errorCode: 'HTML_LOGIN_RESPONSE',
      errorMessage:
        'ระบบส่งกลับเป็นหน้าเว็บ/หน้าล็อกอินแทนข้อมูล JSON กรุณาตรวจสอบสิทธิ์ Web App ของ Google Apps Script',
    };
  }

  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    return {
      status: 'network_error',
      projects: [],
      errorCode: 'INVALID_JSON',
      errorMessage: 'รูปแบบข้อมูลที่ได้รับจากระบบไม่ถูกต้อง',
    };
  }

  if (!data || typeof data !== 'object') {
    return {
      status: 'api_error',
      projects: [],
      errorCode: 'INVALID_PAYLOAD',
      errorMessage: 'ไม่พบข้อมูลโครงการในรูปแบบที่ถูกต้อง',
    };
  }

  const record = data as Record<string, unknown>;
  if (record.ok === false) {
    return {
      status: 'api_error',
      projects: [],
      errorCode: typeof record.code === 'string' ? record.code : 'API_ERROR',
      errorMessage:
        typeof record.message === 'string' && record.message.trim()
          ? record.message.trim()
          : 'โหลดรายชื่อโครงการไม่สำเร็จ',
    };
  }

  const normalizedProjects: ProjectItem[] = [];
  const seenNames = new Set<string>();

  if (Array.isArray(record.projectSummaries)) {
    for (const item of record.projectSummaries) {
      if (!item || typeof item !== 'object') {
        continue;
      }
      const entry = item as Record<string, unknown>;
      const name = typeof entry.name === 'string' ? entry.name.trim() : '';
      if (!name || seenNames.has(name)) {
        continue;
      }
      seenNames.add(name);

      const certificateCount =
        typeof entry.certificateCount === 'number' && Number.isFinite(entry.certificateCount)
          ? entry.certificateCount
          : null;
      const pdfCount =
        typeof entry.pdfCount === 'number' && Number.isFinite(entry.pdfCount)
          ? entry.pdfCount
          : null;

      normalizedProjects.push({
        name,
        certificateCount,
        pdfCount,
      });
    }
  } else if (Array.isArray(record.projects)) {
    for (const item of record.projects) {
      const name = typeof item === 'string' ? item.trim() : '';
      if (!name || seenNames.has(name)) {
        continue;
      }
      seenNames.add(name);
      normalizedProjects.push({
        name,
        certificateCount: null,
        pdfCount: null,
      });
    }
  }

  if (normalizedProjects.length === 0) {
    return {
      status: 'loaded_empty',
      projects: [],
    };
  }

  return {
    status: 'loaded_with_items',
    projects: normalizedProjects,
  };
}

export function parseSearchResponse(
  rawText: string,
  httpOk: boolean,
): SearchResponseParsed {
  if (!httpOk) {
    return {
      status: 'network_error',
      results: [],
      errorMessage: 'ไม่สามารถเชื่อมต่อระบบค้นหาเกียรติบัตรได้ในขณะนี้',
    };
  }

  if (looksLikeHtmlResponse(rawText)) {
    return {
      status: 'html_login',
      results: [],
      errorCode: 'HTML_LOGIN_RESPONSE',
      errorMessage:
        'ระบบส่งกลับเป็นหน้าเว็บ/หน้าล็อกอินแทนข้อมูล JSON กรุณาตรวจสอบสิทธิ์ Web App ของ Google Apps Script',
    };
  }

  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    return {
      status: 'network_error',
      results: [],
      errorCode: 'INVALID_JSON',
      errorMessage: 'รูปแบบข้อมูลที่ได้รับจากระบบค้นหาไม่ถูกต้อง',
    };
  }

  if (!data || typeof data !== 'object') {
    return {
      status: 'api_error',
      results: [],
      errorCode: 'INVALID_PAYLOAD',
      errorMessage: 'เกิดข้อผิดพลาดในการอ่านผลลัพธ์',
    };
  }

  const record = data as Record<string, unknown>;
  if (record.ok === false) {
    return {
      status: 'api_error',
      results: [],
      errorCode: typeof record.code === 'string' ? record.code : 'API_ERROR',
      errorMessage:
        typeof record.message === 'string' && record.message.trim()
          ? record.message.trim()
          : 'ไม่สามารถค้นหาเกียรติบัตรได้ในขณะนี้',
    };
  }

  const rawResults = Array.isArray(record.results) ? record.results : [];
  const results: CertificateRecord[] = rawResults
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      certificateNo: typeof item.certificateNo === 'string' ? item.certificateNo.trim() : '',
      fullName: typeof item.fullName === 'string' ? item.fullName.trim() : '',
      type:
        typeof item.type === 'string'
          ? item.type.trim()
          : typeof item.award === 'string'
            ? item.award.trim()
            : '',
      activity: typeof item.activity === 'string' ? item.activity.trim() : '',
      date: typeof item.date === 'string' ? item.date.trim() : '',
      pdfUrl: typeof item.pdfUrl === 'string' ? item.pdfUrl.trim() : '',
    }));

  if (results.length === 0) {
    return {
      status: 'empty',
      results: [],
    };
  }

  return {
    status: 'success',
    results,
  };
}

export function normalizeAppConfig(raw: unknown): AppConfig {
  const data = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const str = (key: string, fallback = '') =>
    typeof data[key] === 'string' ? (data[key] as string).trim() : fallback;

  return {
    SITE_NAME: str('SITE_NAME', 'CERTIFICATE CENTRAL DYOUTH 2027'),
    LOGO_URL: str('LOGO_URL'),
    BANNER_URL: str('BANNER_URL'),
    APPS_SCRIPT_URL: str('APPS_SCRIPT_URL'),
    FACEBOOK_URL: str('FACEBOOK_URL'),
  };
}
