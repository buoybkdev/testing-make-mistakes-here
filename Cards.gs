/**
 * Driving School Tools - CardService UI Builders
 * All card/UI building functions for the add-on sidebar
 */

/**
 * Build the main home card
 * @returns {Card} The home card
 */
function buildHomeCard_() {
  const foldersInstalled = areFoldersInstalled_();
  const profileConfigured = isProfileConfigured_();
  
  // Status section
  const statusSection = CardService.newCardSection()
    .setHeader("Status");
  
  // Installation status
  const installStatus = foldersInstalled 
    ? "✅ Folders installed" 
    : "⚠️ Folders not installed";
  statusSection.addWidget(
    CardService.newTextParagraph().setText(installStatus)
  );
  
  // Profile status
  const profileStatus = profileConfigured 
    ? "✅ School profile configured" 
    : "⚠️ School profile not set";
  statusSection.addWidget(
    CardService.newTextParagraph().setText(profileStatus)
  );
  
  // Setup section
  const setupSection = CardService.newCardSection()
    .setHeader("Setup");
  
  // Install button
  setupSection.addWidget(
    CardService.newTextButton()
      .setText(foldersInstalled ? "Reinstall Folders" : "Install (Create Folders)")
      .setOnClickAction(
        CardService.newAction().setFunctionName("installFoldersAction_")
      )
  );
  
  // Profile button
  setupSection.addWidget(
    CardService.newTextButton()
      .setText(profileConfigured ? "Edit School Profile" : "Set Up School Profile")
      .setOnClickAction(
        CardService.newAction().setFunctionName("showProfileCard_")
      )
  );
  
  // Settings button
  setupSection.addWidget(
    CardService.newTextButton()
      .setText("Advanced Settings")
      .setOnClickAction(
        CardService.newAction().setFunctionName("showSettingsCard_")
      )
  );
  
  // Reports section (only show if configured)
  const reportsSection = CardService.newCardSection()
    .setHeader("Generate Reports");
  
  if (foldersInstalled && profileConfigured) {
    reportsSection.addWidget(
      CardService.newTextButton()
        .setText("📄 New Course Report")
        .setOnClickAction(
          CardService.newAction().setFunctionName("showNewCourseReportCard_")
        )
    );
    
    reportsSection.addWidget(
      CardService.newTextButton()
        .setText("📋 Course Completion Report")
        .setOnClickAction(
          CardService.newAction().setFunctionName("showCompletionReportCard_")
        )
    );
  } else {
    reportsSection.addWidget(
      CardService.newTextParagraph().setText(
        "Complete setup above to enable report generation."
      )
    );
  }
  
  // Build the card
  return CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader()
        .setTitle("Driving School Tools")
        .setSubtitle("Report Generation Add-on")
    )
    .addSection(statusSection)
    .addSection(setupSection)
    .addSection(reportsSection)
    .build();
}

/**
 * Show profile setup card
 * @param {Object} e - Event object
 * @returns {ActionResponse} Navigation to profile card
 */
function showProfileCard_(e) {
  const card = buildProfileCard_();
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card))
    .build();
}

/**
 * Build the school profile card
 * @returns {Card} The profile setup card
 */
function buildProfileCard_() {
  const profile = getSchoolProfile_();
  
  const section = CardService.newCardSection()
    .setHeader("Enter your school information")
    .addWidget(
      CardService.newTextParagraph().setText(
        "This information will be saved and used in all generated reports."
      )
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("schoolName")
        .setTitle("School Name *")
        .setValue(profile.schoolName)
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("schoolLocation")
        .setTitle("School Location/Address")
        .setValue(profile.schoolLocation)
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("schoolLicense")
        .setTitle("School License Number")
        .setValue(profile.schoolLicense)
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("schoolPhone")
        .setTitle("School Phone Number")
        .setValue(profile.schoolPhone)
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("instructors")
        .setTitle("Instructors (comma-separated)")
        .setValue(profile.instructors)
        .setHint("e.g., John Doe, Jane Smith")
    )
    .addWidget(
      CardService.newTextButton()
        .setText("Save Profile")
        .setOnClickAction(
          CardService.newAction().setFunctionName("saveProfileAction_")
        )
    );
  
  return CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader().setTitle("School Profile")
    )
    .addSection(section)
    .build();
}

/**
 * Show settings card
 * @param {Object} e - Event object
 * @returns {ActionResponse} Navigation to settings card
 */
function showSettingsCard_(e) {
  const card = buildSettingsCard_();
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card))
    .build();
}

/**
 * Build the settings card
 * @returns {Card} The settings card
 */
function buildSettingsCard_() {
  const tableIndex = getStudentTableIndex_();
  
  const section = CardService.newCardSection()
    .setHeader("Advanced Settings")
    .addWidget(
      CardService.newTextInput()
        .setFieldName("studentTableIndex")
        .setTitle("Student Roster Table Index")
        .setValue(String(tableIndex))
        .setHint("0-based index of the table in your template (usually 0)")
    )
    .addWidget(
      CardService.newTextButton()
        .setText("Save Settings")
        .setOnClickAction(
          CardService.newAction().setFunctionName("saveSettingsAction_")
        )
    );
  
  // Add folder link if installed
  const folderUrl = getReportsFolderUrl_();
  if (folderUrl) {
    section.addWidget(
      CardService.newDivider()
    );
    section.addWidget(
      CardService.newTextParagraph().setText("📁 Reports Folder:")
    );
    section.addWidget(
      CardService.newTextButton()
        .setText("Open in Drive")
        .setOpenLink(
          CardService.newOpenLink()
            .setUrl(folderUrl)
            .setOpenAs(CardService.OpenAs.FULL_SIZE)
        )
    );
  }
  
  return CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader().setTitle("Settings")
    )
    .addSection(section)
    .build();
}

/**
 * Show New Course Report card
 * @param {Object} e - Event object
 * @returns {ActionResponse} Navigation to report card
 */
function showNewCourseReportCard_(e) {
  const card = buildReportInputCard_("New Course Report", "generateNewCourseReportAction_");
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card))
    .build();
}

/**
 * Show Completion Report card
 * @param {Object} e - Event object
 * @returns {ActionResponse} Navigation to report card
 */
function showCompletionReportCard_(e) {
  const card = buildReportInputCard_("Course Completion Report", "generateCompletionReportAction_");
  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card))
    .build();
}

/**
 * Build a report input card
 * @param {string} reportTitle - Title for the card
 * @param {string} actionFunction - Function name to call on generate
 * @returns {Card} The report input card
 */
function buildReportInputCard_(reportTitle, actionFunction) {
  // Try to get available sessions from the current spreadsheet
  let sessionsHint = "e.g., January 2025";
  
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) {
      const sheet = ss.getSheetByName(SHEET_NAMES.FORM_RESPONSES);
      if (sheet) {
        const sessions = getAvailableSessions_(sheet);
        if (sessions.length > 0) {
          sessionsHint = "Available: " + sessions.slice(0, 5).join(", ");
          if (sessions.length > 5) {
            sessionsHint += ", ...";
          }
        }
      }
    }
  } catch (err) {
    // Ignore errors, use default hint
  }
  
  const section = CardService.newCardSection()
    .addWidget(
      CardService.newTextParagraph().setText(
        "Enter the session name to generate a report for all students enrolled in that session."
      )
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("sessionName")
        .setTitle("Session Name *")
        .setHint(sessionsHint)
    )
    .addWidget(
      CardService.newTextButton()
        .setText("Generate Report")
        .setOnClickAction(
          CardService.newAction().setFunctionName(actionFunction)
        )
    );
  
  return CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader().setTitle(reportTitle)
    )
    .addSection(section)
    .build();
}

/**
 * Build success card with link to generated report
 * @param {string} reportName - Name of the generated report
 * @param {string} reportUrl - URL to the report
 * @returns {Card} The success card
 */
function buildSuccessCard_(reportName, reportUrl) {
  const section = CardService.newCardSection()
    .addWidget(
      CardService.newTextParagraph().setText("✅ Report generated successfully!")
    )
    .addWidget(
      CardService.newTextParagraph().setText("📄 " + reportName)
    )
    .addWidget(
      CardService.newTextButton()
        .setText("Open Report")
        .setOpenLink(
          CardService.newOpenLink()
            .setUrl(reportUrl)
            .setOpenAs(CardService.OpenAs.FULL_SIZE)
        )
    )
    .addWidget(
      CardService.newDivider()
    )
    .addWidget(
      CardService.newTextButton()
        .setText("← Back to Home")
        .setOnClickAction(
          CardService.newAction().setFunctionName("navigateHome_")
        )
    );
  
  return CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader().setTitle("Success!")
    )
    .addSection(section)
    .build();
}

/**
 * Navigate back to home card
 * @param {Object} e - Event object
 * @returns {ActionResponse} Navigation to home
 */
function navigateHome_(e) {
  return CardService.newActionResponseBuilder()
    .setNavigation(
      CardService.newNavigation()
        .popToRoot()
        .updateCard(buildHomeCard_())
    )
    .build();
}
