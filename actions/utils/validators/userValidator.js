const { userSchema } = require('../schemas/userSchema')
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function normalizeEmail(email) {
    return String(email).trim().toLowerCase()
}

// Validates a string value against the schema field's required/min/max rules.
function validateField(name, value, { trim = true } = {}) {
    const rule = userSchema[name]
    const text = typeof value === 'string' ? (trim ? value.trim() : value) : ''
    if (!text) return [`${name} is required`]
    const errors = []
    if (text.length < rule.min) errors.push(`${name} must be at least ${rule.min} characters`)
    if (text.length > rule.max) errors.push(`${name} must be at most ${rule.max} characters`)
    return errors
}

// Returns an array of error messages (empty when valid).
function validateRegistration(input = {}) {
    const errors = [
        ...validateField('username', input.username),
        ...validateField('email', input.email),
        ...validateField('password', input.password, { trim: false })
    ]

    if (
        typeof input.email === 'string' &&
        input.email.trim() &&
        !EMAIL_REGEX.test(input.email.trim())
    ) {
        errors.push('email is invalid')
    }

    return errors
}
function validateLogin(input = {}) {
    const errors = []

    if (input.email == null || typeof input.email !== 'string' || !input?.email?.trim()) {
        errors.push('email is required')
    }
    if (
        !EMAIL_REGEX.test(input?.email?.trim())
    ) {
        errors.push('email is invalid')
    }

    if (typeof input.password !== 'string' || !input.password) {
        errors.push('password is required')
    } else {
        if (input.password.length < userSchema.password.min) {
            errors.push(`password must be at least ${userSchema.password.min} characters`)
        }

        if (input.password.length > userSchema.password.max) {
            errors.push(`password must be at most ${userSchema.password.max} characters`)
        }
    }

    return errors
}


module.exports = {
    normalizeEmail,
    validateRegistration,
    validateLogin,
}