import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppsScriptUrl,
  parseProjectsResponse,
  parseSearchResponse,
  resolveConfigUrl,
  resolvePdfLinks,
  splitProjectCode,
} from './certificateHelpers';

test('resolveConfigUrl supports root and GitHub Pages subpath base URLs', () => {
  assert.equal(resolveConfigUrl('/'), '/config.json');
  assert.equal(resolveConfigUrl('/cer-cdy2027/'), '/cer-cdy2027/config.json');
  assert.equal(resolveConfigUrl('/cer-cdy2027'), '/cer-cdy2027/config.json');
});

test('buildAppsScriptUrl encodes Thai characters, spaces, and double quotes safely', () => {
  const project =
    'CDY002-2570 : แบบทดสอบออนไลน์วันรัฐธรรมนูญ ประจำปีพุทธศักราช 2569 :" 94 ปี วันรัฐธรรมนูญ : รัฐธรรมนูญของประชาชน"';
  const url = buildAppsScriptUrl('https://script.google.com/macros/s/abc/exec', {
    action: 'search',
    name: 'กัญญาวีร์ ธูสรานนท์',
    project,
  });

  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('action'), 'search');
  assert.equal(parsed.searchParams.get('name'), 'กัญญาวีร์ ธูสรานนท์');
  assert.equal(parsed.searchParams.get('project'), project);
});

test('splitProjectCode extracts leading code while preserving full string if absent', () => {
  const withCode = splitProjectCode(
    'CDY001-2570 : โครงการ My Space พื้นที่ที่มีความหมาย “พื้นที่ของเรา เสียงของเรา สิทธิของเรา”',
  );
  assert.equal(withCode.code, 'CDY001-2570');
  assert.equal(
    withCode.displayTitle,
    'โครงการ My Space พื้นที่ที่มีความหมาย “พื้นที่ของเรา เสียงของเรา สิทธิของเรา”',
  );

  const withoutCode = splitProjectCode('โครงการอบรมยุวชนประชาธิปไตย ภาคกลาง');
  assert.equal(withoutCode.code, null);
  assert.equal(withoutCode.displayTitle, 'โครงการอบรมยุวชนประชาธิปไตย ภาคกลาง');
});

test('resolvePdfLinks extracts Google Drive ID and resourcekey from both /file/d/ and ?id= formats', () => {
  const driveFileD = resolvePdfLinks(
    'https://drive.google.com/file/d/107o0ztLR8WCTXfNHu8Tp-9vb5Z6653Qe/view?usp=drivesdk&resourcekey=0-XYZ',
  );
  assert.equal(driveFileD.isValid, true);
  assert.equal(driveFileD.isGoogleDrive, true);
  assert.equal(driveFileD.fileId, '107o0ztLR8WCTXfNHu8Tp-9vb5Z6653Qe');
  assert.equal(
    driveFileD.previewUrl,
    'https://drive.google.com/file/d/107o0ztLR8WCTXfNHu8Tp-9vb5Z6653Qe/preview?resourcekey=0-XYZ',
  );
  assert.equal(
    driveFileD.downloadUrl,
    'https://drive.google.com/uc?export=download&id=107o0ztLR8WCTXfNHu8Tp-9vb5Z6653Qe&resourcekey=0-XYZ',
  );

  const driveOpenId = resolvePdfLinks('https://drive.google.com/open?id=FILE12345');
  assert.equal(driveOpenId.isValid, true);
  assert.equal(driveOpenId.isGoogleDrive, true);
  assert.equal(
    driveOpenId.previewUrl,
    'https://drive.google.com/file/d/FILE12345/preview',
  );
  assert.equal(
    driveOpenId.downloadUrl,
    'https://drive.google.com/uc?export=download&id=FILE12345',
  );

  const directPdf = resolvePdfLinks('https://example.org/certs/001.pdf');
  assert.equal(directPdf.isValid, true);
  assert.equal(directPdf.isGoogleDrive, false);
  assert.equal(directPdf.previewUrl, 'https://example.org/certs/001.pdf');
  assert.equal(directPdf.downloadUrl, 'https://example.org/certs/001.pdf');

  const invalid = resolvePdfLinks('');
  assert.equal(invalid.isValid, false);
});

test('parseProjectsResponse distinguishes loaded, empty, legacy projects-only, api_error, and html_login', () => {
  const withSummaries = parseProjectsResponse(
    JSON.stringify({
      ok: true,
      projects: ['CDY001-2570 : โครงการทดสอบ'],
      projectSummaries: [
        { name: 'CDY001-2570 : โครงการทดสอบ', certificateCount: 393, pdfCount: 393 },
      ],
    }),
    true,
  );
  assert.equal(withSummaries.status, 'loaded_with_items');
  assert.equal(withSummaries.projects[0].certificateCount, 393);

  const legacyOnly = parseProjectsResponse(
    JSON.stringify({
      ok: true,
      projects: ['CDY001-2570 : โครงการทดสอบ'],
    }),
    true,
  );
  assert.equal(legacyOnly.status, 'loaded_with_items');
  assert.equal(legacyOnly.projects[0].certificateCount, null);
  assert.equal(legacyOnly.projects[0].pdfCount, null);

  const emptyList = parseProjectsResponse(
    JSON.stringify({ ok: true, projects: [], projectSummaries: [] }),
    true,
  );
  assert.equal(emptyList.status, 'loaded_empty');

  const apiErr = parseProjectsResponse(
    JSON.stringify({
      ok: false,
      code: 'MISSING_SPREADSHEET_ID',
      message: 'ยังไม่ได้ตั้งค่า SPREADSHEET_ID ใน Script Properties',
    }),
    true,
  );
  assert.equal(apiErr.status, 'api_error');
  assert.equal(apiErr.errorCode, 'MISSING_SPREADSHEET_ID');

  const htmlLogin = parseProjectsResponse(
    '<!DOCTYPE html><html><head><title>Sign in</title></head><body>accounts.google.com</body></html>',
    true,
  );
  assert.equal(htmlLogin.status, 'html_login');
});

test('parseSearchResponse reads type field accurately and preserves records without pdfUrl', () => {
  const parsed = parseSearchResponse(
    JSON.stringify({
      ok: true,
      results: [
        {
          certificateNo: 'ยปก.พ 0001/2570',
          fullName: 'นายกรวิก เฉิดรักษา',
          type: 'ผู้เข้าร่วมกิจกรรม',
          activity: 'CDY001-2570 : โครงการ My Space',
          date: '24 พฤศจิกายน 2569',
          pdfUrl: '',
        },
      ],
    }),
    true,
  );
  assert.equal(parsed.status, 'success');
  assert.equal(parsed.results.length, 1);
  assert.equal(parsed.results[0].type, 'ผู้เข้าร่วมกิจกรรม');
  assert.equal(parsed.results[0].pdfUrl, '');

  const notFound = parseSearchResponse(JSON.stringify({ ok: true, results: [] }), true);
  assert.equal(notFound.status, 'empty');
});
