/**
 * Driving School Tools - Google Workspace Add-on
 * Main entry points
 * 
 * This add-on helps driving schools generate state-compliant reports
 * by pulling data from Google Sheets and populating Google Doc templates.
 */

/**
 * Master template document IDs (stored in your Drive, shared with link access)
 */
const MASTER_TEMPLATES = {
  NEW_COURSE_REPORT: "1rBnDWOJEFbRzLpkwgO5OoYMA9XdtZPnoZbkX66IzT94",
  COURSE_COMPLETION_REPORT: "1gV_71g3YpdnnLrX3n5hCElUvmBSHcX-9LPYPjVnygrM"
};

/**
 * Property keys for storing configuration
 */
const PROP_KEYS = {
  // School Profile (UserProperties - per user)
  SCHOOL_NAME: "SCHOOL_NAME",
  SCHOOL_LOCATION: "SCHOOL_LOCATION",
  SCHOOL_LICENSE: "SCHOOL_LICENSE",
  SCHOOL_PHONE: "SCHOOL_PHONE",
  SCHOOL_INSTRUCTORS: "SCHOOL_INSTRUCTORS",
  
  // Folder IDs (UserProperties - per user)
  FOLDER_ROOT_ID: "FOLDER_ROOT_ID",
  FOLDER_NEW_COURSE_ID: "FOLDER_NEW_COURSE_ID",
  FOLDER_COMPLETION_ID: "FOLDER_COMPLETION_ID",
  
  // Settings (UserProperties)
  STUDENT_TABLE_INDEX: "STUDENT_TABLE_INDEX"
};

/**
 * Sheet names expected in the workbook
 */
const SHEET_NAMES = {
  FORM_RESPONSES: "Form Responses Sheet",
  SESSION_DATA: "Session Data Table"
};

/**
 * Column indices for Form Responses Sheet (0-indexed)
 */
const FORM_COLS = {
  SESSION: 9,         // Column J - "Sign Up For"
  FIRST_NAME: 3,      // Column D - Legal First Name
  MIDDLE_INITIAL: 4,  // Column E - Middle Initial
  LAST_NAME: 5,       // Column F - Last Name
  DOB: 14,            // Column O - Date of Birth
  PHONE: 15           // Column P - Phone Number
};

/**
 * Column indices for Session Data Table (0-indexed)
 */
const SESSION_COLS = {
  SESSION_NAME: 0,    // Column A
  START_DATE: 2,      // Column C
  END_DATE: 17,       // Column R
  PSO: 20,            // Column U
  CLASS1: 21,         // Column V
  CLASS2: 22,         // Column W
  FINAL_REVIEW: 23,   // Column X
  FINAL_EXAM: 24      // Column Y
};

/**
 * Homepage trigger - returns the main card for the sidebar
 * @param {Object} e - Event object from Google
 * @returns {Card[]} Array of cards to display
 */
function onHomepage(e) {
  return [buildHomeCard_()];
}

/**
 * Optional: Add menu items when spreadsheet opens
 * @param {Object} e - Event object
 */
function onOpen(e) {
  // Menu is optional since we have sidebar, but can be useful
  try {
    SpreadsheetApp.getUi()
      .createMenu("Driving School Tools")
      .addItem("Open Sidebar", "showSidebar_")
      .addToUi();
  } catch (err) {
    // Ignore if UI not available
  }
}

/**
 * Show sidebar (called from menu)
 */
function showSidebar_() {
  const card = buildHomeCard_();
  const ui = CardService.newCardBuilder().build();
  // Note: Sidebar is automatically shown by the add-on framework
}
