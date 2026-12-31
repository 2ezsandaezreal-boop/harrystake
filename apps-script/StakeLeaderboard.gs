/**
 * $10,000 USD OnlyOnStake Leaderboard — Google Apps Script
 *
 * 1. updateStakeLeaderboard() pulls the Stake affiliate leaderboard into the
 *    "Leaderboard" sheet (columns A-F only; column H prize table is untouched).
 * 2. doGet() serves that sheet as JSON so the website can read it without
 *    ever seeing the STAKE_AFFILIATE_TOKEN.
 * 3. installTrigger() refreshes the sheet every 10 minutes.
 *
 * Deploy: Deploy → New deployment → Web app
 *   Execute as: Me    Who has access: Anyone
 * Paste the /exec URL into src/lib/stakeSheet.ts (LEADERBOARD_URL).
 */

function getLeaderboardDateRange() {
  const nowInPhilippines = new Date(Date.now() + 8 * 60 * 60 * 1000);
  let year = nowInPhilippines.getUTCFullYear();
  let month = nowInPhilippines.getUTCMonth();

  if (nowInPhilippines.getUTCDate() < 28) {
    month -= 1;
  }

  const start = new Date(Date.UTC(year, month, 28) - 8 * 60 * 60 * 1000);
  const end = new Date(
    Date.UTC(year, month + 1, 28) - 8 * 60 * 60 * 1000 - 1000
  );

  return { start: start, end: end };
}

const LEADERBOARD_SPREADSHEET_ID = '1Ldi0rVkepMF9De_xkA9-cEgXPbueWIGH9FWE2TqFWdc';
const LEADERBOARD_SHEET_ID = 1410165151;

function getLeaderboardSheet() {
  const spreadsheet = SpreadsheetApp.openById(LEADERBOARD_SPREADSHEET_ID);
  const sheet = spreadsheet
    .getSheets()
    .find(candidate => candidate.getSheetId() === LEADERBOARD_SHEET_ID);

  if (!sheet) {
    throw new Error('Leaderboard sheet tab was not found in the configured spreadsheet.');
  }

  return sheet;
}

function updateStakeLeaderboard() {
  const token = PropertiesService
    .getScriptProperties()
    .getProperty('STAKE_AFFILIATE_TOKEN');

  if (!token) {
    throw new Error(
      'TOKEN NOT FOUND. Check Project Settings → Script Properties.'
    );
  }

  const dateRange = getLeaderboardDateRange();
  const startDate = dateRange.start.getTime();
  const endDate = dateRange.end.getTime();

  const params = [
    'timePeriod=customRange',
    'startDate=' + startDate,
    'endDate=' + endDate,
    'isStakeExclusive=true',
    'limit=100',
    'offset=0'
  ];

  const url =
    'https://api.stake.com/affiliate/leaderboard?' +
    params.join('&');

  Logger.log('START: ' + new Date(startDate));
  Logger.log('END:   ' + new Date(endDate));
  Logger.log('URL: ' + url);

  const response = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: {
      'x-access-token': token,
      'Accept': 'text/csv'
    },
    muteHttpExceptions: true
  });

  const status = response.getResponseCode();
  const body = response.getContentText();

  Logger.log('HTTP STATUS: ' + status);
  Logger.log('RESPONSE:\n' + body);

  if (status !== 200) {
    throw new Error(
      'Stake API returned HTTP ' + status + '\n\n' + body
    );
  }

  const data = Utilities.parseCsv(body).filter(row =>
    row.some(cell => String(cell).trim() !== '')
  );

  if (data.length < 2) {
    throw new Error('Stake returned no leaderboard rows; existing sheet data was left unchanged.');
  }

  const sheet = getLeaderboardSheet();

  // ONLY clear columns A-F
  sheet.getRange('A:F').clearContent();

  // Make sure only A-F are written
  const rows = data.length;

  const output = data.map(row => {
    const newRow = row.slice(0, 6);

    while (newRow.length < 6) {
      newRow.push('');
    }

    return newRow;
  });

  // Write ONLY A-F
  sheet
    .getRange(1, 1, rows, 6)
    .setValues(output);

  // Bold header A-F
  sheet
    .getRange(1, 1, 1, 6)
    .setFontWeight('bold');

  // Resize ONLY A-F
  sheet.autoResizeColumns(1, 6);

  PropertiesService
    .getScriptProperties()
    .setProperty('LEADERBOARD_UPDATED_AT', new Date().toISOString());

  Logger.log('ROWS WRITTEN: ' + rows);
  Logger.log('UPDATED: A-F ONLY');
  Logger.log('COLUMN H WAS NOT TOUCHED');
}

/**
 * Public JSON endpoint for the website.
 * Returns { startDate, endDate, updatedAt, headers, rows } where each row is
 * an object keyed by the Stake CSV header (A-F only).
 */
function doGet() {
  const dateRange = getLeaderboardDateRange();
  const sheet = getLeaderboardSheet();

  let headers = [];
  let rows = [];

  if (sheet.getLastRow() > 0) {
    const values = sheet
      .getRange(1, 1, sheet.getLastRow(), 6)
      .getDisplayValues();

    headers = values[0].map(h => String(h).trim());

    rows = values
      .slice(1)
      .filter(row => row.some(cell => String(cell).trim() !== ''))
      .map(row => {
        const obj = {};
        headers.forEach((h, i) => {
          if (h) obj[h] = row[i];
        });
        return obj;
      });
  }

  const payload = {
    startDate: dateRange.start.toISOString(),
    endDate: dateRange.end.toISOString(),
    updatedAt: PropertiesService
      .getScriptProperties()
      .getProperty('LEADERBOARD_UPDATED_AT'),
    headers: headers,
    rows: rows
  };

  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Run once to refresh the sheet every 10 minutes. */
function installTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'updateStakeLeaderboard')
    .forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('updateStakeLeaderboard')
    .timeBased()
    .everyMinutes(10)
    .create();
}
