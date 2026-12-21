'use strict'

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const dotenv = require('dotenv')

// ============================================================
// Configuration
// ============================================================

const ROOT = path.resolve(__dirname, '..')

const ENV_FILES = {
  local: '.env.local',
  dev: '.env.dev',
  stage: '.env.stage',
  production: '.env.production'
}

const REQUIRED_VARIABLES = [
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'ALLOWED_ORIGINS',
  'ENCRYPTION_KEY',
  'API_BASE_URL'
]

const environment = process.argv[2]
const dryRun = process.argv.includes('--dry-run')

// ============================================================
// Helpers
// ============================================================

function fail(message) {
  throw new Error(message)
}

function readEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    fail(`Environment file not found: ${path.basename(filePath)}`)
  }

  return dotenv.parse(fs.readFileSync(filePath))
}

// ============================================================
// Validate custom environment
// ============================================================

function validateConfig(config) {
  for (const key of REQUIRED_VARIABLES) {
    if (
      typeof config[key] !== 'string' ||
      !config[key].trim()
    ) {
      fail(`Missing required environment variable: ${key}`)
    }
  }

  if (!/^[1-9]\d*(s|m|h|d)$/.test(config.JWT_EXPIRES_IN)) {
    fail('Invalid JWT_EXPIRES_IN')
  }

  if (config.JWT_SECRET.length < 32) {
    fail('JWT_SECRET must contain at least 32 characters')
  }

  if (config.ENCRYPTION_KEY.length < 32) {
    fail('ENCRYPTION_KEY must contain at least 32 characters')
  }

  const origins = config.ALLOWED_ORIGINS
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)

  if (!origins.length) {
    fail('ALLOWED_ORIGINS cannot be empty')
  }

  for (const origin of origins) {
    let url

    try {
      url = new URL(origin)
    } catch {
      fail(`Invalid CORS origin: ${origin}`)
    }

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.origin !== origin
    ) {
      fail(`Invalid CORS origin: ${origin}`)
    }
  }

  console.log('[OK] Custom environment validated')
}

// ============================================================
// Merge custom variables while preserving Adobe configuration
// ============================================================

function mergeCustomEnv(originalContent, customConfig) {
  const lines = originalContent.split(/\r?\n/)

  // Remove only the four custom variable definitions.
  const filteredLines = lines.filter(line => {
    const match = line.match(
      /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/
    )

    return !match || !REQUIRED_VARIABLES.includes(match[1])
  })

  // Append selected custom variables.
  for (const key of REQUIRED_VARIABLES) {
    filteredLines.push(
      `${key}=${JSON.stringify(customConfig[key])}`
    )
  }

  return filteredLines.join('\n')
}

// ============================================================
// Adobe deployment
// ============================================================

function runDeployment(config) {
  console.log('')
  console.log('Starting Adobe App Builder deployment...')
  console.log('')

  const isWindows = process.platform === 'win32'

  // Use cmd.exe explicitly on Windows.
  const command = isWindows ? 'cmd.exe' : 'aio'

  const args = isWindows
    ? ['/d', '/s', '/c', 'aio.cmd app deploy']
    : ['app', 'deploy']

  const result = spawnSync(command, args, {
    cwd: ROOT,
    env: {
      ...process.env,
      ...config
    },
    stdio: 'inherit',
    shell: false
  })

  if (result.error) {
    fail(`Unable to execute Adobe CLI: ${result.error.message}`)
  }

  if (result.status !== 0) {
    fail(`Adobe deployment failed with exit code ${result.status}`)
  }

  console.log('[OK] Adobe deployment completed successfully')
}

// ============================================================
// Main
// ============================================================

function main() {
  console.log('')
  console.log('====================================')
  console.log('App Builder Deployment')
  console.log('====================================')
  console.log('')

  if (!Object.hasOwn(ENV_FILES, environment)) {
    fail('Invalid environment. Use local, dev, stage or production')
  }

  const adobeEnvPath = path.join(ROOT, '.env')

  const customEnvPath = path.join(
    ROOT,
    ENV_FILES[environment]
  )

  const configPath = path.join(ROOT, 'app.config.yaml')

  if (!fs.existsSync(adobeEnvPath)) {
    fail('Adobe-generated .env file not found')
  }

  if (!fs.existsSync(configPath)) {
    fail('app.config.yaml file not found')
  }

  const customConfig = readEnv(customEnvPath)

  validateConfig(customConfig)

  // Select only the four supported custom variables.
  const selectedCustomConfig = Object.fromEntries(
    REQUIRED_VARIABLES.map(key => [key, customConfig[key]])
  )

  const originalContent = fs.readFileSync(
    adobeEnvPath,
    'utf8'
  )

  const adobeConfig = dotenv.parse(originalContent)

  const mergedConfig = {
    ...adobeConfig,
    ...selectedCustomConfig
  }

  console.log(`Environment: ${environment}`)
  console.log(`Configuration: ${ENV_FILES[environment]}`)
  console.log(`JWT expiry: ${selectedCustomConfig.JWT_EXPIRES_IN}`)
  console.log(`Allowed origins: ${selectedCustomConfig.ALLOWED_ORIGINS}`)
  console.log('JWT secret: Configured')
  console.log('Encryption key: Configured')

  if (dryRun) {
    console.log('')
    console.log('[OK] Validation successful')
    console.log('Deployment skipped')
    return
  }

  const updatedContent = mergeCustomEnv(
    originalContent,
    selectedCustomConfig
  )

  // Preserve Adobe-generated credentials.
  // Keep custom variables in .env after deployment.
  fs.writeFileSync(
    adobeEnvPath,
    updatedContent,
    { mode: 0o600 }
  )

  console.log('')
  console.log('[OK] Custom variables synchronized into .env')

  // Execute deployment once.
  runDeployment(mergedConfig)

  console.log('')
  console.log('====================================')
  console.log(' Deployment successful')
  console.log('====================================')
}

try {
  main()
} catch (error) {
  console.error('')
  console.error(`[FAILED] ${error.message}`)
  process.exitCode = 1
}