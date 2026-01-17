/**
 * Driving School Tools - Report Generation
 * Core functions for generating New Course and Course Completion reports
 */

/**
 * Report types enum
 */
const REPORT_TYPES = {
  NEW_COURSE: "NEW_COURSE",
  COMPLETION: "COMPLETION"
};

/**
 * Generate New Course Report action handler
 * @param {Object} e - Event object with formInput
 * @returns {ActionResponse} CardService response
 */
function generateNewCourseReportAction_(e) {
  return generateReport_(e, REPORT_TYPES.NEW_COURSE);
}

/**
 * Generate Course Completion Report action handler
 * @param {Object} e - Event object with formInput
 * @returns {ActionResponse} CardService response
 */
function generateCompletionReportAction_(e) {
  return generateReport_(e, REPORT_TYPES.COMPLETION);
}

/**
 * Main report generation function
 * @param {Object} e - Event object with formInput
 * @param {string} reportType - REPORT_TYPES value
 * @returns {ActionResponse} CardService response
 */
function generateReport_(e, reportType) {
  // Validate prerequisites
  const folders = getInstalledFolders_();
  if (!folders) {
    return notify_("Please run Install first to create output folders.");
  }
  
  if (!isProfileConfigured_()) {
    return notify_("Please set up your School Profile first.");
  }
  
  // Get active spreadsheet
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    return notify_("Please open a Google Sheet first, then try again.");
  }
  
  // Validate required sheets exist
  const sheets = validateRequiredSheets_(ss);
  if (!sheets) {
    return notify_(
      "Missing required sheets. Please ensure your spreadsheet has: '" + 
      SHEET_NAMES.FORM_RESPONSES + "' and '" + SHEET_NAMES.SESSION_DATA + "'"
    );
  }
  
  // Get session name from form input
  const inputs = (e && e.formInput) ? e.formInput : {};
  const sessionName = getFormValue_(inputs, "sessionName");
  
  if (!sessionName) {
    return notify_("Please enter a session name (e.g., 'January 2025').");
  }
  
  // Get session details
  const sessionData = getSessionDetails_(sheets.sessionSheet, sessionName);
  if (!sessionData) {
    return notify_("Session '" + sessionName + "' not found in Session Data Table.");
  }
  
  // Get student records
  const students = getStudentRecords_(sheets.formSheet, sessionName);
  if (students.length === 0) {
    return notify_("No students found for session '" + sessionName + "'.");
  }
  
  if (students.length > 30) {
    return notify_("Warning: " + students.length + " students found. Maximum is 30 per session.");
  }
  
  // Get school profile
  const profile = getSchoolProfile_();
  
  // Determine template and folder based on report type
  let templateId, folderId, reportPrefix;
  
  if (reportType === REPORT_TYPES.NEW_COURSE) {
    templateId = MASTER_TEMPLATES.NEW_COURSE_REPORT;
    folderId = folders.newCourseId;
    reportPrefix = "New Course Report";
  } else {
    templateId = MASTER_TEMPLATES.COURSE_COMPLETION_REPORT;
    folderId = folders.completionId;
    reportPrefix = "Course Completion Report";
  }
  
  // Generate the report
  try {
    const newDoc = generateReportDocument_(
      templateId,
      folderId,
      reportPrefix,
      sessionData,
      profile,
      students,
      reportType
    );
    
    // Return success with link to document
    return CardService.newActionResponseBuilder()
      .setNotification(
        CardService.newNotification().setText(
          "Report generated: " + newDoc.getName()
        )
      )
      .setNavigation(
        CardService.newNavigation().pushCard(
          buildSuccessCard_(newDoc.getName(), newDoc.getUrl())
        )
      )
      .build();
      
  } catch (err) {
    console.error("Report generation error:", err);
    return notify_("Error generating report: " + err.message);
  }
}

/**
 * Generate the actual report document
 * @param {string} templateId - Google Doc template ID
 * @param {string} folderId - Destination folder ID
 * @param {string} reportPrefix - Report name prefix
 * @param {Object} sessionData - Session details
 * @param {Object} profile - School profile
 * @param {Object[]} students - Array of student records
 * @param {string} reportType - Report type for table formatting
 * @returns {File} The newly created document file
 */
function generateReportDocument_(templateId, folderId, reportPrefix, sessionData, profile, students, reportType) {
  // Copy the template
  const templateFile = DriveApp.getFileById(templateId);
  const folder = DriveApp.getFolderById(folderId);
  const docName = sessionData.session + " - " + reportPrefix;
  const newFile = templateFile.makeCopy(docName, folder);
  
  // Open the document for editing
  const doc = DocumentApp.openById(newFile.getId());
  const body = doc.getBody();
  
  // Replace school profile placeholders
  body.replaceText("{{School_Name}}", profile.schoolName || "");
  body.replaceText("{{School_Location}}", profile.schoolLocation || "");
  body.replaceText("{{School_License}}", profile.schoolLicense || "");
  body.replaceText("{{School_Phone}}", profile.schoolPhone || "");
  body.replaceText("{{Instructors}}", profile.instructors || "");
  
  // Replace session placeholders
  body.replaceText("{{Session}}", sessionData.session || "");
  body.replaceText("{{Start_Date}}", sessionData.startDate || "");
  body.replaceText("{{End_Date}}", sessionData.endDate || "");
  body.replaceText("{{PSO}}", sessionData.pso || "");
  body.replaceText("{{Class1}}", sessionData.class1 || "");
  body.replaceText("{{Class2}}", sessionData.class2 || "");
  body.replaceText("{{Final_Exam_Review}}", sessionData.finalReview || "");
  body.replaceText("{{Final_Exam}}", sessionData.finalExam || "");
  
  // Replace generated date
  body.replaceText("{{Today_Date}}", formatDate_(new Date(), "long"));
  
  // Handle student roster table
  const tableIndex = getStudentTableIndex_();
  const tables = body.getTables();
  
  if (tables && tables.length > tableIndex) {
    const studentTable = tables[tableIndex];
    populateStudentTable_(studentTable, students, reportType);
  } else {
    console.log("No table found at index " + tableIndex);
  }
  
  // Save and close
  doc.saveAndClose();
  
  return newFile;
}

/**
 * Populate the student roster table
 * @param {Table} table - The Google Doc table element
 * @param {Object[]} students - Array of student records
 * @param {string} reportType - Report type for column handling
 */
function populateStudentTable_(table, students, reportType) {
  // Remove all rows except header (row 0)
  while (table.getNumRows() > 1) {
    table.removeRow(1);
  }
  
  // Add student rows
  students.forEach((student, index) => {
    const row = table.appendTableRow();
    
    // Column 1: Number
    row.appendTableCell(String(index + 1));
    
    // Column 2: Name (LAST FIRST MI)
    row.appendTableCell(student.formattedName || "");
    
    // Column 3: DOB
    row.appendTableCell(student.dob || "");
    
    // Column 4: Phone
    row.appendTableCell(student.phone || "");
    
    // For Course Completion reports, add blank columns
    if (reportType === REPORT_TYPES.COMPLETION) {
      // Column 5: Completion Date (blank for handwriting)
      row.appendTableCell("");
      
      // Column 6: CCC# (blank for handwriting)
      row.appendTableCell("");
    }
  });
}
