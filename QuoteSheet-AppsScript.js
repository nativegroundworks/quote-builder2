// Native Groundworks — QUOTE SHEET Apps Script
// Handles quote saves + auto-syncs new customers to Lead Sheet
//
// IMPORTANT SETUP: Set the LEAD_SHEET_SCRIPT_URL variable below to your
// Lead Management Apps Script URL before deploying.
//
// QUOTE SHEET COLUMN MAP:
// A=1  Lead ID          (from IMPORTRANGE — do not write)
// B=2  Date Created     (from IMPORTRANGE — do not write)
// C=3  First Name       (from IMPORTRANGE — do not write)
// D=4  Last Name        (from IMPORTRANGE — do not write)
// E=5  Email            (from IMPORTRANGE — do not write)
// F=6  Phone            (from IMPORTRANGE — do not write)
// G=7  Company          (from IMPORTRANGE — do not write)
// H=8  Street           (from IMPORTRANGE — do not write)
// I=9  City             (from IMPORTRANGE — do not write)
// J=10 State            (from IMPORTRANGE — do not write)
// K=11 ZIP              (from IMPORTRANGE — do not write)
// L=12 Quote Date
// M=13 Quote Total
// N=14 Quote Notes / Mode
// O=15 LI1 Title  |
// P=16 LI1 Desc   |  Line Items 1–15, 3 cols each
// Q=17 LI1 Price  |
// ... through BG=59 (LI15 Price)
// BH=60 Quote ID

// ── CONFIGURATION ─────────────────────────────────────────────────────────────
// Paste your Lead Management Apps Script URL here:
var LEAD_SHEET_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyNN8pptgKlleXO.../exec";

var CLIENT_COLS     = 11;
var QUOTE_DATE_COL  = 12;
var QUOTE_TOTAL_COL = 13;
var QUOTE_NOTES_COL = 14;
var LINE_ITEM_START = 15;
var MAX_LINE_ITEMS  = 15;
var QUOTE_ID_COL    = 60;
var TOTAL_COLS      = 60;

// ── HELPERS ───────────────────────────────────────────────────────────────────
function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Check if a customer already exists in the Lead Sheet by email or phone
function customerExistsInLeadSheet(email, phone) {
  if (!LEAD_SHEET_SCRIPT_URL || LEAD_SHEET_SCRIPT_URL.indexOf("...") > -1) {
    return false; // URL not configured
  }
  try {
    var url = LEAD_SHEET_SCRIPT_URL + "?action=searchLeads&q=" + encodeURIComponent((email || phone || "").trim());
    var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var data = JSON.parse(response.getContentText());
    if (data.results && data.results.length > 0) {
      // Check for exact email or phone match (search returns partial name matches too)
      var searchEmail = (email || "").toLowerCase().trim();
      var searchPhone = (phone || "").replace(/\D/g, "");
      for (var i = 0; i < data.results.length; i++) {
        var r = data.results[i];
        var rEmail = (r.email || "").toLowerCase().trim();
        var rPhone = (r.phone || "").replace(/\D/g, "");
        if ((searchEmail && rEmail === searchEmail) ||
            (searchPhone && searchPhone.length > 6 && rPhone === searchPhone)) {
          return true;
        }
      }
    }
    return false;
  } catch(e) {
    Logger.log("customerExistsInLeadSheet error: " + e.toString());
    return false; // If check fails, don't block the quote save
  }
}

// Add a new customer to the Lead Sheet via its Apps Script
function addCustomerToLeadSheet(client, quoteTotal, quoteId) {
  if (!LEAD_SHEET_SCRIPT_URL || LEAD_SHEET_SCRIPT_URL.indexOf("...") > -1) {
    return { success: false, error: "Lead sheet URL not configured" };
  }
  try {
    var payload = {
      action: "addLead",
      firstName:   client.firstName  || "",
      lastName:    client.lastName   || "",
      email:       client.email      || "",
      phone:       client.phone      || "",
      street:      client.street     || "",
      city:        client.city       || "",
      state:       client.state      || "DE",
      zip:         client.zip        || "",
      source:      "Quote Builder",
      status:      "Quote Sent",
      notes:       "Added via Quote Builder. Quote #" + quoteId + " — $" + quoteTotal,
      dateCreated: new Date().toLocaleDateString("en-US"),
    };
    var options = {
      method: "POST",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    };
    var response = UrlFetchApp.fetch(LEAD_SHEET_SCRIPT_URL, options);
    var result = JSON.parse(response.getContentText());
    Logger.log("addCustomerToLeadSheet result: " + JSON.stringify(result));
    return result;
  } catch(e) {
    Logger.log("addCustomerToLeadSheet error: " + e.toString());
    return { success: false, error: e.toString() };
  }
}

// ── POST HANDLER ──────────────────────────────────────────────────────────────
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data  = JSON.parse(e.postData.contents);

    // ── SEARCH LEADS ──────────────────────────────────────────────────────────
    if (data.action === "searchLeads") {
      var query = (data.q || data.query || "").toString().toLowerCase().trim();
      if (!query || query.length < 2) {
        return jsonOut({ success: true, results: [] });
      }
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return jsonOut({ success: true, results: [] });

      var rows = sheet.getRange(2, 1, lastRow - 1, CLIENT_COLS).getValues();
      var matches = [];

      for (var i = 0; i < rows.length; i++) {
        var row       = rows[i];
        var firstName = (row[2] || "").toString().trim();
        var lastName  = (row[3] || "").toString().trim();
        if (!firstName && !lastName) continue;

        var fullName = (firstName + " " + lastName).toLowerCase();
        if (fullName.indexOf(query) !== -1 ||
            firstName.toLowerCase().indexOf(query) !== -1 ||
            lastName.toLowerCase().indexOf(query)  !== -1) {
          matches.push({
            row:       i + 2,
            sheetRow:  i + 2,
            id:        (row[0]  || "").toString(),
            firstName: firstName,
            lastName:  lastName,
            email:     (row[4]  || "").toString(),
            phone:     (row[5]  || "").toString(),
            street:    (row[7]  || "").toString(),
            city:      (row[8]  || "").toString(),
            state:     (row[9]  || "").toString(),
            zip:       (row[10] || "").toString(),
          });
          if (matches.length >= 10) break;
        }
      }
      return jsonOut({ success: true, results: matches });
    }

    // ── SAVE QUOTE ────────────────────────────────────────────────────────────
    if (data.action === "saveQuote") {
      var client    = data.client || {};
      var lineItems = data.lineItems || [];
      var total     = parseFloat(data.total) || 0;
      var discount  = parseFloat(data.discount) || 0;
      var quoteId   = data.id || "";
      var quoteMode = data.quoteMode || "onsite";
      var lastRow   = sheet.getLastRow();

      if (lastRow < 2) return jsonOut({ success: false, error: "Sheet is empty" });

      // Always append a new row — preserves all quote versions for the same customer
      // Each save = one row. Multiple quotes per customer = multiple rows, all kept.
      var isNewCust = false;
      var matchRow  = lastRow + 1;

      // Write client info to Quote Sheet (columns C–K) on every save
      sheet.getRange(matchRow, 3).setValue(client.firstName || "");
      sheet.getRange(matchRow, 4).setValue(client.lastName  || "");
      sheet.getRange(matchRow, 5).setValue(client.email     || "");
      sheet.getRange(matchRow, 6).setValue(client.phone     || "");
      sheet.getRange(matchRow, 8).setValue(client.street    || "");
      sheet.getRange(matchRow, 9).setValue(client.city      || "");
      sheet.getRange(matchRow, 10).setValue(client.state    || "");
      sheet.getRange(matchRow, 11).setValue(client.zip      || "");

      // Check if this is a new customer (no prior row with this email/phone)
      var isNewCust = false;
      if (lastRow >= 2) {
        var searchEmail = (client.email || "").toString().toLowerCase().trim();
        var searchPhone = (client.phone || "").toString().replace(/\D/g, "");
        var existRows = sheet.getRange(2, 1, lastRow - 1, CLIENT_COLS).getValues();
        var found = false;
        for (var i = 0; i < existRows.length; i++) {
          var rowEmail = (existRows[i][4] || "").toString().toLowerCase().trim();
          var rowPhone = (existRows[i][5] || "").toString().replace(/\D/g, "");
          if ((searchEmail && rowEmail === searchEmail) ||
              (searchPhone && searchPhone.length > 6 && rowPhone === searchPhone)) {
            found = true;
            break;
          }
        }
        isNewCust = !found;
      } else {
        isNewCust = true;
      }

      // If brand new customer, sync to Lead Sheet
      if (isNewCust) {
        var alreadyInLeads = customerExistsInLeadSheet(client.email, client.phone);
        if (!alreadyInLeads) {
          addCustomerToLeadSheet(client, total, quoteId);
        }
      }

      // Write quote header
      sheet.getRange(matchRow, QUOTE_DATE_COL).setValue(
        new Date().toLocaleDateString("en-US")
      );
      sheet.getRange(matchRow, QUOTE_TOTAL_COL).setValue(total);
      sheet.getRange(matchRow, QUOTE_NOTES_COL).setValue(
        quoteMode === "takeoff" ? "Design Takeoff" : "On-Site Quote"
      );

      // Clear and write line items
      sheet.getRange(matchRow, LINE_ITEM_START, 1, MAX_LINE_ITEMS * 3).clearContent();

      var cap = Math.min(lineItems.length, MAX_LINE_ITEMS);
      for (var j = 0; j < cap; j++) {
        var baseCol = LINE_ITEM_START + (j * 3);
        var item    = lineItems[j];
        sheet.getRange(matchRow, baseCol    ).setValue(item.name        || "");
        sheet.getRange(matchRow, baseCol + 1).setValue(item.description || "");
        sheet.getRange(matchRow, baseCol + 2).setValue(parseFloat(item.price) || 0);
      }

      sheet.getRange(matchRow, QUOTE_ID_COL).setValue(quoteId);

      return jsonOut({
        success:       true,
        row:           matchRow,
        isNewCustomer: isNewCust,
        lineItemCount: cap,
        total:         total,
        quoteId:       quoteId,
      });
    }

    return jsonOut({ success: false, error: "Unknown action: " + data.action });

  } catch(err) {
    return jsonOut({ success: false, error: err.toString() });
  }
}

// ── GET HANDLER ───────────────────────────────────────────────────────────────
function doGet(e) {
  try {
    var action = e.parameter.action;
    var sheet  = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (action === "searchLeads") {
      var query   = (e.parameter.q || "").toString().toLowerCase().trim();
      var lastRow = sheet.getLastRow();
      if (!query || query.length < 2 || lastRow < 2) {
        return jsonOut({ success: true, results: [] });
      }

      var rows    = sheet.getRange(2, 1, lastRow - 1, CLIENT_COLS).getValues();
      var matches = [];

      for (var i = 0; i < rows.length; i++) {
        var row       = rows[i];
        var firstName = (row[2] || "").toString().trim();
        var lastName  = (row[3] || "").toString().trim();
        if (!firstName && !lastName) continue;

        var fullName = (firstName + " " + lastName).toLowerCase();
        if (fullName.indexOf(query) !== -1 ||
            firstName.toLowerCase().indexOf(query) !== -1 ||
            lastName.toLowerCase().indexOf(query)  !== -1) {
          matches.push({
            row:       i + 2,
            sheetRow:  i + 2,
            id:        (row[0]  || "").toString(),
            firstName: firstName,
            lastName:  lastName,
            email:     (row[4]  || "").toString(),
            phone:     (row[5]  || "").toString(),
            street:    (row[7]  || "").toString(),
            city:      (row[8]  || "").toString(),
            state:     (row[9]  || "").toString(),
            zip:       (row[10] || "").toString(),
          });
          if (matches.length >= 10) break;
        }
      }
      return jsonOut({ success: true, results: matches });
    }

    return jsonOut({ success: false, error: "Unknown action" });

  } catch(err) {
    return jsonOut({ success: false, error: err.toString() });
  }
}
