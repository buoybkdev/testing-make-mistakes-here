/**
 * Driving School Tools - Data Helpers
 * Functions for reading and transforming sheet data
 */

/**
 * Get student records for a specific session, sorted by last name
 * @param {Sheet} sheet - The Form Responses Sheet
 * @param {string} sessionName - The session to filter by
 * @returns {Object[]} Array of student objects
 */
function getStudentRecords_(sheet, sessionName) {
  const data = sheet.getDataRange().getValues();
  const students = [];
  
  // Skip header row (index 0)
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const rowSession = String(row[FORM_COLS.SESSION] || "").trim();
    
    // Match session name (case-insensitive)
    if (rowSession.toLowerCase() === sessionName.toLowerCase()) {
      const firstName = row[FORM_COLS.FIRST_NAME];
      const middleInitial = row[FORM_COLS.MIDDLE_INITIAL];
      const lastName = row[FORM_COLS.LAST_NAME];
      
      students.push({
        firstName: firstName,
        middleInitial: middleInitial,
        lastName: lastName,
        formattedName: formatStudentName_(firstName, middleInitial, lastName),
        sortKey: getSortableLastName_(lastName),
        dob: formatDate_(row[FORM_COLS.DOB], "short"),
        phone: formatPhoneNumber_(row[FORM_COLS.PHONE])
      });
    }
  }
  
  // Sort alphabetically by last name
  students.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  
  return students;
}

/**
 * Get session details from the Session Data Table
 * @param {Sheet} sheet - The Session Data Table sheet
 * @param {string} sessionName - The session to find
 * @returns {Object|null} Session data object or null if not found
 */
function getSessionDetails_(sheet, sessionName) {
  const data = sheet.getDataRange().getValues();
  
  // Skip header row (index 0)
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const rowSession = String(row[SESSION_COLS.SESSION_NAME] || "").trim();
    
    if (rowSession.toLowerCase() === sessionName.toLowerCase()) {
      return {
        session: row[SESSION_COLS.SESSION_NAME],
        startDate: formatDate_(row[SESSION_COLS.START_DATE], "long"),
        endDate: formatDate_(row[SESSION_COLS.END_DATE], "long"),
        pso: row[SESSION_COLS.PSO] || "N/A",
        class1: row[SESSION_COLS.CLASS1] || "N/A",
        class2: row[SESSION_COLS.CLASS2] || "N/A",
        finalReview: row[SESSION_COLS.FINAL_REVIEW] || "N/A",
        finalExam: row[SESSION_COLS.FINAL_EXAM] || "N/A"
      };
    }
  }
  
  return null;
}

/**
 * Get a list of unique session names from the Form Responses sheet
 * @param {Sheet} sheet - The Form Responses Sheet
 * @returns {string[]} Array of unique session names
 */
function getAvailableSessions_(sheet) {
  const data = sheet.getDataRange().getValues();
  const sessions = new Set();
  
  // Skip header row
  for (let i = 1; i < data.length; i++) {
    const session = String(data[i][FORM_COLS.SESSION] || "").trim();
    if (session) {
      sessions.add(session);
    }
  }
  
  return Array.from(sessions).sort();
}

/**
 * Count students in a session
 * @param {Sheet} sheet - The Form Responses Sheet
 * @param {string} sessionName - The session to count
 * @returns {number} Number of students
 */
function countStudentsInSession_(sheet, sessionName) {
  const data = sheet.getDataRange().getValues();
  let count = 0;
  
  for (let i = 1; i < data.length; i++) {
    const rowSession = String(data[i][FORM_COLS.SESSION] || "").trim();
    if (rowSession.toLowerCase() === sessionName.toLowerCase()) {
      count++;
    }
  }
  
  return count;
}
