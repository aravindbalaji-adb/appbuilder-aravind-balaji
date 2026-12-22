import React from 'react'

export function EyeIcon ({
  size = 24,
  className = '',
  ...props
}) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={className}
      aria-hidden='true'
      {...props}
    >
      <path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z' />
      <circle cx='12' cy='12' r='3' />
    </svg>
  )
}

export function EyeOffIcon ({
  size = 24,
  className = '',
  ...props
}) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={className}
      aria-hidden='true'
      {...props}
    >
      <path d='M3 3l18 18' />
      <path d='M10.6 5.1A11 11 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3.1 3.9' />
      <path d='M6.2 6.2C3.5 8.2 2 12 2 12s3.5 7 10 7a10.5 10.5 0 0 0 4.1-.8' />
      <path d='M10 10a3 3 0 0 0 4 4' />
    </svg>
  )
}

export function CloseIcon({
  size = 20,
  className = "",
  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}