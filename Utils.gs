/**
 * Driving School Tools - Utility Functions
 * Date formatting, phone formatting, and helper functions
 */

/**
 * Format a date value
 * @param {Date|string|number} value - The date to format
 * @param {string} style - "long" for "January 15, 2025" or "short" for "1/15/2025"
 * @returns {string} Formatted date string
 */
function formatDate_(value, style) {
  if (!value) return "";
  
  const tz = Session.getScriptTimeZone();
  let dateObj;
  
  // Check if it's already a Date object
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    dateObj = value;
  } else {
    // Try to parse string/number
    dateObj = new Date(value);
    if (isNaN(dateObj.getTime())) {
      return String(value); // Return as-is if can't parse
    }
  }
  
  if (style === "long") {
    return Utilities.formatDate(dateObj, tz, "MMMM d, yyyy");
  }
  return Utilities.formatDate(dateObj, tz, "M/d/yyyy");
}

/**
 * Format a phone number to (XXX) XXX-XXXX format
 * @param {string|number} phone - The phone number to format
 * @returns {string} Formatted phone number
 */
function formatPhoneNumber_(phone) {
  if (!phone) return "";
  
  // Remove all non-digit characters
  const digits = String(phone).replace(/\D/g, "");
  
  // Format based on length
  if (digits.length === 10) {
    return "(" + digits.substring(0, 3) + ") " + 
           digits.substring(3, 6) + "-" + 
           digits.substring(6);
  }
  
  if (digits.length === 11 && digits.startsWith("1")) {
    return "+1 (" + digits.substring(1, 4) + ") " + 
           digits.substring(4, 7) + "-" + 
           digits.substring(7);
  }
  
  // Return cleaned digits if can't format
  return digits;
}

/**
 * Format student name as "LAST FIRST MI" (uppercase)
 * @param {string} firstName - Legal first name
 * @param {string} middleInitial - Middle initial
 * @param {string} lastName - Last name
 * @returns {string} Formatted name
 */
function formatStudentName_(firstName, middleInitial, lastName) {
  const first = (firstName || "").toString().trim().toUpperCase();
  const mi = (middleInitial || "").toString().trim().toUpperCase();
  const last = (lastName || "").toString().trim().toUpperCase();
  
  let name = last;
  if (first) {
    name += " " + first;
  }
  if (mi) {
    name += " " + mi;
  }
  
  return name;
}

/**
 * Create a notification response for CardService actions
 * @param {string} message - Message to display
 * @returns {ActionResponse} CardService action response
 */
function notify_(message) {
  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText(message))
    .build();
}

/**
 * Create a notification and navigate to root
 * @param {string} message - Message to display
 * @returns {ActionResponse} CardService action response
 */
function notifyAndPopToRoot_(message) {
  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText(message))
    .setNavigation(CardService.newNavigation().popToRoot())
    .build();
}

/**
 * Validate that required sheets exist in the spreadsheet
 * @param {Spreadsheet} ss - The spreadsheet to check
 * @returns {Object|null} Object with sheet references or null if missing
 */
function validateRequiredSheets_(ss) {
  const formSheet = ss.getSheetByName(SHEET_NAMES.FORM_RESPONSES);
  const sessionSheet = ss.getSheetByName(SHEET_NAMES.SESSION_DATA);
  
  if (!formSheet || !sessionSheet) {
    return null;
  }
  
  return {
    formSheet: formSheet,
    sessionSheet: sessionSheet
  };
}

/**
 * Get the last name for sorting purposes
 * @param {string} lastName - The last name
 * @returns {string} Normalized last name for sorting
 */
function getSortableLastName_(lastName) {
  return (lastName || "").toString().trim().toUpperCase();
}
