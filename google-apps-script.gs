// =================================================================
//  HoteleroPro v3.0 - Google Apps Script for CRUD Operations
// =================================================================
//
// INSTRUCTIONS FOR THE USER:
//
// 1. Open your Google Sheet that contains the data for the app.
// 2. Go to "Extensions" > "Apps Script".
// 3. Paste this entire script into the `Code.gs` file, replacing any existing content.
// 4. IMPORTANT: In the script below, replace "YOUR_SPREADSHEET_ID" with the actual ID of your spreadsheet.
//    You can find this ID in the URL of your Google Sheet. For example, in "https://docs.google.com/spreadsheets/d/1B7uFmRNlB1kwQ55e-Io3XySAdwhtze1ptqzVQvzN8Zs/edit",
//    the ID is "1B7uFmRNlB1kwQ55e-Io3XySAdwhtze1ptqzVQvzN8Zs".
// 5. Save the script (File > Save).
// 6. Deploy the script as a Web App:
//    a. Click the "Deploy" button and select "New deployment".
//    b. In the "Select type" dialog, choose "Web app".
//    c. For "Execute as", select "Me (your Google account)".
//    d. For "Who has access", select "Anyone". **THIS IS CRUCIAL for the app to work.**
//    e. Click "Deploy".
//    f. Authorize the script when prompted. You might see a "Google hasn't verified this app" warning. Click "Advanced" and then "Go to (your script name)".
// 7. Copy the "Web app URL" provided after deployment. You will need to add this URL to your application's code.
//
// =================================================================

const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID"; // <--- REPLACE THIS
const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const { sheetName, action, data, id } = payload;

    if (!sheetName || !action) {
      return createJsonResponse({ status: 'error', message: 'Missing required parameters: sheetName and action.' });
    }

    const sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) {
      return createJsonResponse({ status: 'error', message: `Sheet "${sheetName}" not found.` });
    }

    switch (action) {
      case 'create':
        return handleCreate(sheet, data);
      case 'update':
        return handleUpdate(sheet, id, data);
      case 'delete':
        return handleDelete(sheet, id);
      default:
        return createJsonResponse({ status: 'error', message: `Invalid action: ${action}` });
    }

  } catch (error) {
    return createJsonResponse({ status: 'error', message: `Script error: ${error.message}` });
  }
}

function handleCreate(sheet, data) {
  const headers = getHeaders(sheet);
  const newRow = headers.map(header => data[header] || "");
  sheet.appendRow(newRow);
  return createJsonResponse({ status: 'success', message: 'Row created successfully.' });
}

function handleUpdate(sheet, id, data) {
  const rowIndex = findRowIndexById(sheet, id);
  if (rowIndex === -1) {
    return createJsonResponse({ status: 'error', message: `Row with ID "${id}" not found.` });
  }

  const headers = getHeaders(sheet);
  const newRowData = headers.map(header => data[header] !== undefined ? data[header] : sheet.getRange(rowIndex, headers.indexOf(header) + 1).getValue());

  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([newRowData]);
  return createJsonResponse({ status: 'success', message: `Row ${id} updated successfully.` });
}

function handleDelete(sheet, id) {
  const rowIndex = findRowIndexById(sheet, id);
  if (rowIndex === -1) {
    return createJsonResponse({ status: 'error', message: `Row with ID "${id}" not found.` });
  }
  sheet.deleteRow(rowIndex);
  return createJsonResponse({ status: 'success', message: `Row ${id} deleted successfully.` });
}

// Helper function to find the row index based on the unique ID (e.g., 'reservations-5')
function findRowIndexById(sheet, id) {
  // The ID is generated as `sheetname-rowIndex`. We can extract the original row index.
  // Note: App Script rows are 1-indexed, while the data is 0-indexed.
  // The ID is based on the CSV export, which has a header row.
  // So, the data for row `N` in the sheet is at index `N-2` in the fetched data array.
  // The ID `sheetname-(N-2)` corresponds to row `N` in the sheet UI.
  // Example: 'reservations-0' is the first data row, which is row 2 in the sheet.
  try {
    const parts = id.split('-');
    const dataIndex = parseInt(parts[parts.length - 1], 10);
    // Row in sheet = data index + header row + 1 (for 1-based index)
    return dataIndex + 2;
  } catch (e) {
    return -1; // Invalid ID format
  }
}

function getHeaders(sheet) {
  // Assuming headers are in the first row
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(h => toCamelCase(h.toString().trim()));
}

function toCamelCase(s) {
  return s
    .toLowerCase()
    .replace(/[^a-zA-Z0-9_]+(.)/g, function(m, chr) { return chr.toUpperCase(); })
    .replace(/_([a-z])/g, function(g) { return g[1].toUpperCase(); });
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
