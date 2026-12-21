import React from 'react'
import { Link } from 'react-router-dom'

const VARIANTS = [
  'primary',
  'secondary',
  'success',
  'danger',
  'warning',
  'info'
]

const SIZES = ['sm', 'md', 'lg']

function Button ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  to,
  href,
  className = '',
  onClick,
  ...rest
}) {
  const selectedVariant = VARIANTS.includes(variant)
    ? variant
    : 'primary'

  const selectedSize = SIZES.includes(size)
    ? size
    : 'md'

  const isDisabled = disabled || loading

  const classes = [
    'button',
    selectedVariant,
    `button-${selectedSize}`,
    fullWidth && 'button-full-width',
    loading && 'button-loading',
    className
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {loading && (
        <span
          className='button-spinner'
          aria-hidden='true'
        />
      )}

      {!loading && leftIcon && (
        <span
          className='button-icon'
          aria-hidden='true'
        >
          {leftIcon}
        </span>
      )}

      <span className='button-label'>
        {children}
      </span>

      {!loading && rightIcon && (
        <span
          className='button-icon'
          aria-hidden='true'
        >
          {rightIcon}
        </span>
      )}
    </>
  )

  const handleClick = (event) => {
    if (isDisabled) {
      event.preventDefault()
      return
    }

    onClick?.(event)
  }

  // React Router navigation
  if (to) {
    return (
      <Link
        {...rest}
        to={to}
        className={classes}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        tabIndex={isDisabled ? -1 : undefined}
        onClick={handleClick}
      >
        {content}
      </Link>
    )
  }

  // External or regular link
  if (href) {
    return (
      <a
        {...rest}
        href={isDisabled ? undefined : href}
        className={classes}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        tabIndex={isDisabled ? -1 : undefined}
        onClick={handleClick}
      >
        {content}
      </a>
    )
  }

  // Native HTML button
  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      {content}
    </button>
  )
}

export default Button