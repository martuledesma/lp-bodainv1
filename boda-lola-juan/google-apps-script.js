var SHEET_NAME = "Confirmaciones";

function doGet(e) {
  var sheet = getSheet();
  ensureHeaders(sheet);

  try {
    if (e && e.parameter && e.parameter.test === "1") {
      sheet.appendRow([
        new Date(),
        "Lola y Juan",
        1,
        1,
        "Prueba",
        "Landing",
        "Sin restricciones"
      ]);

      return ContentService
        .createTextOutput("OK - fila de prueba guardada")
        .setMimeType(ContentService.MimeType.TEXT);
    }

    if (e && e.parameter && e.parameter.payload) {
      var data = getPayload(e);
      var rows = saveGuests(sheet, data);

      return ContentService
        .createTextOutput("OK - " + rows + " invitados guardados")
        .setMimeType(ContentService.MimeType.TEXT);
    }
  } catch (error) {
    logError(error, e);

    return ContentService
      .createTextOutput("ERROR: " + error)
      .setMimeType(ContentService.MimeType.TEXT);
  }

  return ContentService
    .createTextOutput("OK - Google Sheets conectado")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  var sheet = getSheet();
  ensureHeaders(sheet);

  try {
    var data = getPayload(e);
    saveGuests(sheet, data);

    return ContentService
      .createTextOutput("OK")
      .setMimeType(ContentService.MimeType.TEXT);
  } catch (error) {
    logError(error, e);

    return ContentService
      .createTextOutput("ERROR: " + error)
      .setMimeType(ContentService.MimeType.TEXT);
  }
}

function saveGuests(sheet, data) {
  var guests = data.guests || [];

  if (guests.length === 0) {
    throw new Error("No llegaron invitados");
  }

  for (var i = 0; i < guests.length; i++) {
    var guest = guests[i];

    sheet.appendRow([
      new Date(),
      data.couple || "Lola y Juan",
      data.guestCount || guests.length,
      i + 1,
      guest.name || "",
      guest.lastname || "",
      guest.food || "Sin restricciones"
    ]);
  }

  return guests.length;
}

function getPayload(e) {
  var payloadText = "";

  if (e && e.parameter && e.parameter.payload) {
    payloadText = e.parameter.payload;
  } else if (e && e.parameters && e.parameters.payload && e.parameters.payload.length) {
    payloadText = e.parameters.payload[0];
  } else if (e && e.postData && e.postData.contents) {
    payloadText = e.postData.contents;
  }

  if (!payloadText) {
    throw new Error("No llego payload");
  }

  if (payloadText.indexOf("payload=") === 0 || payloadText.indexOf("&payload=") > -1) {
    payloadText = extractPayloadFromFormBody(payloadText);
  }

  return JSON.parse(payloadText);
}

function extractPayloadFromFormBody(body) {
  var parts = body.split("&");

  for (var i = 0; i < parts.length; i++) {
    var pair = parts[i].split("=");
    var key = decodeURIComponent(pair[0].replace(/\+/g, " "));

    if (key === "payload") {
      return decodeURIComponent((pair[1] || "").replace(/\+/g, " "));
    }
  }

  throw new Error("Llego formulario, pero sin campo payload");
}

function getSheet() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  return sheet;
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() > 0) {
    return;
  }

  sheet.appendRow([
    "Fecha de envio",
    "Boda",
    "Cantidad total",
    "Invitado numero",
    "Nombre",
    "Apellido",
    "Requerimiento o alergia"
  ]);
}

function logError(error, e) {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName("Errores");

  if (!sheet) {
    sheet = spreadsheet.insertSheet("Errores");
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Fecha", "Error", "PostData", "Parametros"]);
  }

  sheet.appendRow([
    new Date(),
    String(error),
    e && e.postData ? e.postData.contents : "",
    e && e.parameter ? JSON.stringify(e.parameter) : ""
  ]);
}
