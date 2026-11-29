/**
 * CERTIFICATE CENTRAL DYOUTH 2027
 * Google Apps Script Web App สำหรับอ่านข้อมูลเกียรติบัตรจาก Google Sheets
 * โครงสร้างชีต:
 * - แถว 1: ชื่อระบบ
 * - แถว 2: หัวตาราง
 * - แถว 3 เป็นต้นไป:
 *   A = เลขที่
 *   B = ชื่อ-นามสกุล
 *   C = ประเภท
 *   D = กิจกรรม
 *   E = วันที่
 *   F = เกียรติบัตร (PDF URL หรือลิงก์ Google Drive)
 */

var SPREADSHEET_ID = '1Q5VCltNoepbBQqHDsQ1llD1x5jU7tHLRRXJqJkaUC8k';
var SHEET_NAME = 'คลังเกียรติบัตร';
var DATA_START_ROW = 3;
var NUM_COLUMNS = 6;

function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    var action = trimString_(params.action).toLowerCase();

    if (action === 'health') {
      return jsonResponse_(handleHealth_());
    }

    if (action === 'projects') {
      return jsonResponse_(handleProjects_());
    }

    if (action === 'search') {
      return jsonResponse_(handleSearch_(params.name, params.project));
    }

    return jsonResponse_({
      ok: false,
      code: 'UNKNOWN_ACTION',
      message: 'ไม่รองรับคำสั่ง action ที่ระบุ กรุณาใช้ health, projects หรือ search'
    });
  } catch (err) {
    var code = (err && err.code) ? err.code : 'INTERNAL_ERROR';
    var message = (err && err.message) ? err.message : 'เกิดข้อผิดพลาดในการประมวลผลข้อมูล';
    return jsonResponse_({
      ok: false,
      code: code,
      message: message
    });
  }
}

function handleHealth_() {
  var sheet = openCertificateSheet_();
  var lastRow = sheet.getLastRow();
  var rowCount = lastRow >= DATA_START_ROW ? (lastRow - DATA_START_ROW + 1) : 0;

  return {
    ok: true,
    status: 'healthy',
    sheetName: sheet.getName(),
    rowCount: rowCount,
    timestamp: new Date().toISOString()
  };
}

function handleProjects_() {
  var rows = readCertificateRows_();
  var projects = [];
  var summaryMap = {};

  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var activity = row.activity;
    if (!activity) {
      continue;
    }

    if (!summaryMap[activity]) {
      summaryMap[activity] = {
        name: activity,
        certificateCount: 0,
        pdfCount: 0
      };
      projects.push(activity);
    }

    if (row.fullName) {
      summaryMap[activity].certificateCount += 1;
      if (row.pdfUrl) {
        summaryMap[activity].pdfCount += 1;
      }
    }
  }

  var projectSummaries = [];
  for (var j = 0; j < projects.length; j++) {
    projectSummaries.push(summaryMap[projects[j]]);
  }

  return {
    ok: true,
    projects: projects,
    projectSummaries: projectSummaries
  };
}

function handleSearch_(rawName, rawProject) {
  var queryName = trimString_(rawName);
  if (!queryName) {
    return {
      ok: false,
      code: 'MISSING_NAME',
      message: 'กรุณากรอกชื่อหรือนามสกุลที่ต้องการค้นหา'
    };
  }

  var targetProject = trimString_(rawProject);
  var rows = readCertificateRows_();
  var results = [];

  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (!row.fullName) {
      continue;
    }

    if (targetProject && row.activity !== targetProject) {
      continue;
    }

    if (matchesNameQuery_(row.fullName, queryName)) {
      results.push({
        certificateNo: row.certificateNo,
        fullName: row.fullName,
        type: row.type,
        activity: row.activity,
        date: row.date,
        pdfUrl: row.pdfUrl
      });
    }
  }

  return {
    ok: true,
    results: results
  };
}

function openCertificateSheet_() {
  var ss;
  try {
    ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (err) {
    throw createCodedError_('SPREADSHEET_OPEN_ERROR', 'ไม่สามารถเปิดไฟล์ Google Sheets ที่กำหนดได้');
  }

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw createCodedError_('SHEET_NOT_FOUND', 'ไม่พบแผ่นชีต "' + SHEET_NAME + '" ในไฟล์ Google Sheets');
  }

  return sheet;
}

function readCertificateRows_() {
  var sheet = openCertificateSheet_();
  var lastRow = sheet.getLastRow();

  if (lastRow < DATA_START_ROW) {
    return [];
  }

  var rowCount = lastRow - DATA_START_ROW + 1;
  var range = sheet.getRange(DATA_START_ROW, 1, rowCount, NUM_COLUMNS);
  var displayValues = range.getDisplayValues();
  var richTextValues = range.getRichTextValues();
  var formulas = range.getFormulas();

  var rows = [];
  for (var i = 0; i < displayValues.length; i++) {
    var cols = displayValues[i];
    var richCols = richTextValues[i];
    var formulaCols = formulas[i];

    var certificateNo = trimString_(cols[0]);
    var fullName = trimString_(cols[1]);
    var type = trimString_(cols[2]);
    var activity = trimString_(cols[3]);
    var date = trimString_(cols[4]);
    var pdfUrl = extractPdfUrl_(
      cols[5],
      richCols ? richCols[5] : null,
      formulaCols ? formulaCols[5] : ''
    );

    if (!certificateNo && !fullName && !type && !activity && !date && !pdfUrl) {
      continue;
    }

    rows.push({
      certificateNo: certificateNo,
      fullName: fullName,
      type: type,
      activity: activity,
      date: date,
      pdfUrl: pdfUrl
    });
  }

  return rows;
}

function extractPdfUrl_(displayValue, richTextValue, formulaValue) {
  if (richTextValue) {
    var directLink = trimString_(richTextValue.getLinkUrl());
    if (isValidHttpUrl_(directLink)) {
      return directLink;
    }

    var runs = richTextValue.getRuns();
    if (runs && runs.length) {
      for (var r = 0; r < runs.length; r++) {
        var runLink = trimString_(runs[r].getLinkUrl());
        if (isValidHttpUrl_(runLink)) {
          return runLink;
        }
      }
    }
  }

  var formulaStr = trimString_(formulaValue);
  if (formulaStr) {
    var hyperlinkMatch = formulaStr.match(/^=HYPERLINK\s*\(\s*"([^"]+)"/i);
    if (hyperlinkMatch && hyperlinkMatch[1]) {
      var formulaUrl = trimString_(hyperlinkMatch[1]);
      if (isValidHttpUrl_(formulaUrl)) {
        return formulaUrl;
      }
    }
  }

  var plainText = trimString_(displayValue);
  if (isValidHttpUrl_(plainText)) {
    return plainText;
  }

  return '';
}

function isValidHttpUrl_(value) {
  return /^https?:\/\/\S+$/i.test(value || '');
}

function normalizeForCompare_(text) {
  return trimString_(text).replace(/\s+/g, ' ').toLowerCase();
}

function stripThaiTitle_(normalizedText) {
  var prefixes = [
    'ว่าที่ร้อยตรี',
    'ว่าที่ร้อยโท',
    'ว่าที่ร้อยเอก',
    'ว่าที่ ร.ต.',
    'ว่าที่ ร.ท.',
    'ว่าที่ ร.อ.',
    'เด็กหญิง',
    'เด็กชาย',
    'นางสาว',
    'ด.ญ.',
    'ด.ช.',
    'น.ส.',
    'นาง',
    'นาย',
    'คุณ',
    'miss',
    'mrs.',
    'ms.',
    'mr.',
    'dr.'
  ];

  var text = normalizedText;
  for (var i = 0; i < prefixes.length; i++) {
    var prefix = prefixes[i];
    if (text.indexOf(prefix) === 0) {
      return trimString_(text.slice(prefix.length));
    }
  }
  return text;
}

function matchesNameQuery_(fullName, rawQuery) {
  var normName = normalizeForCompare_(fullName);
  var normQuery = normalizeForCompare_(rawQuery);
  if (!normName || !normQuery) {
    return false;
  }

  var strippedName = stripThaiTitle_(normName);
  var strippedQuery = stripThaiTitle_(normQuery);

  if (normName.indexOf(normQuery) !== -1) {
    return true;
  }

  if (strippedQuery && strippedName.indexOf(strippedQuery) !== -1) {
    return true;
  }

  var effectiveQuery = strippedQuery || normQuery;
  var tokens = effectiveQuery.split(' ');
  var allMatched = true;
  for (var i = 0; i < tokens.length; i++) {
    var token = tokens[i];
    if (!token) {
      continue;
    }
    if (strippedName.indexOf(token) === -1 && normName.indexOf(token) === -1) {
      allMatched = false;
      break;
    }
  }

  return allMatched;
}

function trimString_(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).replace(/^\s+|\s+$/g, '');
}

function createCodedError_(code, message) {
  var err = new Error(message);
  err.code = code;
  return err;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
