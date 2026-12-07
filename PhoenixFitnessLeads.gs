const BRANCH_TABS = {
  nallurhalli: 'Nallurhalli',
  kannamangala: 'Kannamangala',
  'budegere cross': 'Budegere Cross',
};

const HEADERS = [
  'Timestamp', 'Name', 'Email', 'Mobile Number', 'Branch', 'UTM Source',
  'UTM Medium', 'UTM Campaign', 'UTM Term', 'UTM Content', 'UTM ID',
];

const EXTRA_UTM_FIELDS = [
  'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
];

function setupHeaders() {
  withSpreadsheet(function (spreadsheet) {
    const originalTab = spreadsheet.getSheetByName('Sheet1');
    if (originalTab && !spreadsheet.getSheetByName('Nallurhalli')) {
      ensureHeaders(originalTab);
      originalTab.setName('Nallurhalli');
    }

    const branches = Object.values(BRANCH_TABS);
    branches.forEach(function (branch) {
      const sheet = getOrCreateTab(spreadsheet, branch);
      ensureHeaders(sheet);
      sheet.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');
      ensureRequestIdColumn(sheet).setFontWeight('bold');
      sheet.hideColumns(11);
    });

    const allLeads = getOrCreateTab(spreadsheet, 'All Leads');
    ensureHeaders(allLeads);
    const view = allLeads.getRange('A2');
    const currentFormula = view.getFormula();
    if (/^=LET\(leads,VSTACK\(/i.test(currentFormula) &&
        /,1,FALSE\),""\)\)$/i.test(currentFormula)) {
      view.setFormula(currentFormula.replace(/,1,FALSE\),""\)\)$/i, ',1,TRUE),""))'));
    } else if (!currentFormula) {
      if (allLeads.getLastRow() > 1) {
        throw new Error('Move the existing All Leads data before running setup.');
      }
      const ranges = branches.map(function (branch) {
        return "'" + branch + "'!A2:J";
      });
      view.setFormula(
        '=LET(leads,VSTACK(' + ranges.join(',') +
        '),IFNA(SORT(FILTER(leads,INDEX(leads,0,1)<>""),1,TRUE),""))'
      );
      allLeads.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');
    }
  });
}

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch {
    return reply({ ok: false, error: 'Invalid JSON' });
  }

  const name = stringValue(data?.name);
  const email = stringValue(data?.email).toLowerCase();
  const mobile = stringValue(data?.mobile_number).replace(/\s/g, '');
  const branchKey = stringValue(data?.branch).toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(BRANCH_TABS, branchKey)) {
    return reply({ ok: false, error: 'Invalid or missing branch' });
  }

  if (name.length < 2 || email.length > 254 ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      !/^\+91\d{10}$/.test(mobile)) {
    return reply({ ok: false, error: 'Invalid name, email, or mobile number' });
  }

  const branch = BRANCH_TABS[branchKey];
  const requestId = stringValue(data?.requestId);
  if (requestId && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
    return reply({ ok: false, error: 'Invalid request ID' });
  }
  const submittedAt = new Date(stringValue(data?.submittedAt));
  const timestamp = Number.isNaN(submittedAt.getTime()) ? new Date() : submittedAt;
  const source = stringValue(data?.utm_source) || 'website';
  const extraUtm = EXTRA_UTM_FIELDS.map(function (key) {
    return sheetText(stringValue(data?.[key]));
  });

  try {
    withSpreadsheet(function (spreadsheet) {
      const sheet = spreadsheet.getSheetByName(branch);
      if (!sheet) {
        throw new Error('Run setupHeaders before accepting leads.');
      }
      ensureHeaders(sheet);
      sheet.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');
      if (requestId) {
        ensureRequestIdColumn(sheet);
        const lastRow = sheet.getLastRow();
        if (lastRow > 1 && sheet.getRange(2, 11, lastRow - 1)
          .createTextFinder(requestId).matchEntireCell(true).findNext()) {
          return;
        }
      }
      sheet.appendRow([
        timestamp, sheetText(name), sheetText(email), sheetText(mobile), branch,
        sheetText(source), ...extraUtm, requestId,
      ]);
      sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
    });
    return reply({ ok: true });
  } catch (error) {
    console.error(error.message);
    return reply({ ok: false, error: 'Could not save the lead' });
  }
}

function withSpreadsheet(action) {
  const spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty('SPREADSHEET_ID');
  if (!spreadsheetId) {
    throw new Error('Set SPREADSHEET_ID in Project Settings > Script properties.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    action(SpreadsheetApp.openById(spreadsheetId));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateTab(spreadsheet, name) {
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function ensureRequestIdColumn(sheet) {
  const header = sheet.getRange('K1');
  const current = header.getValue();
  if (current === '') {
    header.setValue('Request ID');
  } else if (current !== 'Request ID') {
    throw new Error('Column K is already in use in ' + sheet.getName() + '.');
  }
  return header;
}

function ensureHeaders(sheet) {
  const range = sheet.getRange(1, 1, 1, HEADERS.length);
  const current = range.getValues()[0];
  if (current.some(function (value, index) {
    return value !== '' && value !== HEADERS[index];
  })) {
    throw new Error('Check the existing headers in ' + sheet.getName() + '.');
  }
  if (current.includes('')) {
    range.setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

function stringValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function sheetText(value) {
  return value ? "'" + value : '';
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
