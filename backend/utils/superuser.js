const bcrypt = require('bcryptjs');

let superuserCredentials = {
  username: null,
  passwordHash: null,
  initialized: false
};

/**
 * Initialize super user credentials from environment variables
 * This should be called once when the server starts
 */
const initializeSuperUser = async () => {
  try {
    const username = process.env.SUPERUSER_USERNAME;
    const password = process.env.SUPERUSER_PASSWORD;

    if (!username || !password) {
      console.warn('⚠️  SUPERUSER_USERNAME and/or SUPERUSER_PASSWORD not set in .env');
      console.warn('⚠️  Super user functionality will be disabled');
      return false;
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    superuserCredentials = {
      username,
      passwordHash,
      initialized: true
    };

    console.log('✅ Super user initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Error initializing super user:', error.message);
    return false;
  }
};

/**
 * Validate super user credentials
 * @param {string} username - Username to validate
 * @param {string} password - Password to validate
 * @returns {Promise<boolean>} - True if credentials are valid
 */
const validateSuperUser = async (username, password) => {
  if (!superuserCredentials.initialized) {
    return false;
  }

  if (username !== superuserCredentials.username) {
    return false;
  }

  return await bcrypt.compare(password, superuserCredentials.passwordHash);
};

/**
 * Check if super user is initialized
 * @returns {boolean}
 */
const isSuperUserInitialized = () => {
  return superuserCredentials.initialized;
};

module.exports = {
  initializeSuperUser,
  validateSuperUser,
  isSuperUserInitialized
};
