/**
 * Driving School Tools - Installation & Folder Setup
 * Creates the output folder structure in the user's Google Drive
 */

/**
 * Install action - creates folder structure
 * @param {Object} e - Event object
 * @returns {ActionResponse} CardService response
 */
function installFoldersAction_(e) {
  try {
    // Check if already installed
    const existing = getInstalledFolders_();
    if (existing) {
      // Verify folders still exist
      try {
        DriveApp.getFolderById(existing.rootId);
        DriveApp.getFolderById(existing.newCourseId);
        DriveApp.getFolderById(existing.completionId);
        return notify_("Folders already installed and verified!");
      } catch (err) {
        // Folders were deleted, reinstall
        console.log("Existing folders not found, reinstalling...");
      }
    }
    
    // Create root folder
    const rootFolder = DriveApp.createFolder("Driving School Reports");
    
    // Create subfolders
    const newCourseFolder = rootFolder.createFolder("New Course Reports");
    const completionFolder = rootFolder.createFolder("Course Completion Reports");
    
    // Save folder IDs to properties
    const props = PropertiesService.getUserProperties();
    props.setProperties({
      [PROP_KEYS.FOLDER_ROOT_ID]: rootFolder.getId(),
      [PROP_KEYS.FOLDER_NEW_COURSE_ID]: newCourseFolder.getId(),
      [PROP_KEYS.FOLDER_COMPLETION_ID]: completionFolder.getId()
    });
    
    return CardService.newActionResponseBuilder()
      .setNotification(
        CardService.newNotification().setText(
          "Folders created! Check your Drive for 'Driving School Reports'"
        )
      )
      .setNavigation(CardService.newNavigation().updateCard(buildHomeCard_()))
      .build();
      
  } catch (err) {
    console.error("Install error:", err);
    return notify_("Error creating folders: " + err.message);
  }
}

/**
 * Get or verify a folder exists
 * @param {string} folderId - The folder ID to verify
 * @returns {Folder|null} The folder or null if not found
 */
function verifyFolder_(folderId) {
  try {
    return DriveApp.getFolderById(folderId);
  } catch (err) {
    return null;
  }
}

/**
 * Get the URL for the root reports folder
 * @returns {string|null} Folder URL or null if not installed
 */
function getReportsFolderUrl_() {
  const folders = getInstalledFolders_();
  if (!folders) return null;
  
  try {
    const folder = DriveApp.getFolderById(folders.rootId);
    return folder.getUrl();
  } catch (err) {
    return null;
  }
}
