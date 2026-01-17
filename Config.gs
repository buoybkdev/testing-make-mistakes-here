/**
 * Driving School Tools - Configuration Management
 * Handles school profile storage and retrieval
 */

/**
 * Get the school profile from user properties
 * @returns {Object} School profile object
 */
function getSchoolProfile_() {
  const props = PropertiesService.getUserProperties();
  
  return {
    schoolName: props.getProperty(PROP_KEYS.SCHOOL_NAME) || "",
    schoolLocation: props.getProperty(PROP_KEYS.SCHOOL_LOCATION) || "",
    schoolLicense: props.getProperty(PROP_KEYS.SCHOOL_LICENSE) || "",
    schoolPhone: props.getProperty(PROP_KEYS.SCHOOL_PHONE) || "",
    instructors: props.getProperty(PROP_KEYS.SCHOOL_INSTRUCTORS) || ""
  };
}

/**
 * Save school profile from card input
 * @param {Object} e - Event object with formInput
 * @returns {ActionResponse} CardService response
 */
function saveProfileAction_(e) {
  const inputs = (e && e.formInput) ? e.formInput : {};
  
  const schoolName = getFormValue_(inputs, "schoolName");
  const schoolLocation = getFormValue_(inputs, "schoolLocation");
  const schoolLicense = getFormValue_(inputs, "schoolLicense");
  const schoolPhone = getFormValue_(inputs, "schoolPhone");
  const instructors = getFormValue_(inputs, "instructors");
  
  // Validate required fields
  if (!schoolName) {
    return notify_("School Name is required.");
  }
  
  // Save to user properties
  const props = PropertiesService.getUserProperties();
  props.setProperties({
    [PROP_KEYS.SCHOOL_NAME]: schoolName,
    [PROP_KEYS.SCHOOL_LOCATION]: schoolLocation,
    [PROP_KEYS.SCHOOL_LICENSE]: schoolLicense,
    [PROP_KEYS.SCHOOL_PHONE]: schoolPhone,
    [PROP_KEYS.SCHOOL_INSTRUCTORS]: instructors
  });
  
  return notifyAndPopToRoot_("School profile saved successfully!");
}

/**
 * Check if the school profile is configured
 * @returns {boolean} True if profile has required fields
 */
function isProfileConfigured_() {
  const profile = getSchoolProfile_();
  return !!(profile.schoolName);
}

/**
 * Get installed folder IDs from properties
 * @returns {Object|null} Folder IDs or null if not installed
 */
function getInstalledFolders_() {
  const props = PropertiesService.getUserProperties();
  
  const rootId = props.getProperty(PROP_KEYS.FOLDER_ROOT_ID);
  const newCourseId = props.getProperty(PROP_KEYS.FOLDER_NEW_COURSE_ID);
  const completionId = props.getProperty(PROP_KEYS.FOLDER_COMPLETION_ID);
  
  if (!rootId || !newCourseId || !completionId) {
    return null;
  }
  
  return {
    rootId: rootId,
    newCourseId: newCourseId,
    completionId: completionId
  };
}

/**
 * Check if folders are installed
 * @returns {boolean} True if folders exist
 */
function areFoldersInstalled_() {
  return getInstalledFolders_() !== null;
}

/**
 * Get the student table index setting
 * @returns {number} The table index (default 0)
 */
function getStudentTableIndex_() {
  const props = PropertiesService.getUserProperties();
  const raw = props.getProperty(PROP_KEYS.STUDENT_TABLE_INDEX);
  const idx = raw ? Number(raw) : 0;
  return isNaN(idx) ? 0 : idx;
}

/**
 * Save student table index setting
 * @param {Object} e - Event object with formInput
 * @returns {ActionResponse} CardService response
 */
function saveSettingsAction_(e) {
  const inputs = (e && e.formInput) ? e.formInput : {};
  const rawIndex = getFormValue_(inputs, "studentTableIndex");
  const idx = rawIndex ? Number(rawIndex) : 0;
  
  if (isNaN(idx) || idx < 0) {
    return notify_("Table index must be 0 or greater.");
  }
  
  PropertiesService.getUserProperties().setProperty(
    PROP_KEYS.STUDENT_TABLE_INDEX, 
    String(idx)
  );
  
  return notifyAndPopToRoot_("Settings saved!");
}

/**
 * Helper to extract form input value
 * @param {Object} inputs - Form inputs object
 * @param {string} fieldName - Field name to extract
 * @returns {string} Trimmed value or empty string
 */
function getFormValue_(inputs, fieldName) {
  if (inputs[fieldName]) {
    // Handle array or string
    const val = Array.isArray(inputs[fieldName]) 
      ? inputs[fieldName][0] 
      : inputs[fieldName];
    return String(val || "").trim();
  }
  return "";
}
