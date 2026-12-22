import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import './AuthFallback.css'

function AuthFallback ({
  onRetry,
  retrying = false
}) {
  const navigate = useNavigate()
  const location = useLocation()

  const handleSignIn = () => {
    navigate('/login', {
      state: {
        from: `${location.pathname}${location.search}`
      }
    })
  }

  return (
    <section
      className='auth-fallback'
      aria-labelledby='auth-fallback-title'
    >
      <div className='auth-fallback-content'>

        {/* Authentication icon */}
        <div
          className='auth-fallback-icon'
          aria-hidden='true'
        >
          <svg
            viewBox='0 0 64 64'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <rect
              x='12'
              y='27'
              width='40'
              height='29'
              rx='6'
              stroke='currentColor'
              strokeWidth='3'
            />

            <path
              d='M20 27V19C20 12.4 25.4 7 32 7S44 12.4 44 19V27'
              stroke='currentColor'
              strokeWidth='3'
              strokeLinecap='round'
            />

            <circle
              cx='32'
              cy='40'
              r='3'
              fill='currentColor'
            />

            <path
              d='M32 43V48'
              stroke='currentColor'
              strokeWidth='3'
              strokeLinecap='round'
            />
          </svg>
        </div>

        {/* Heading */}
        <h2
          id='auth-fallback-title'
          className='auth-fallback-title'
        >
          Sign in to continue
        </h2>

        {/* Description */}
        <p className='auth-fallback-description'>
          Access your account to continue your shopping experience.
        </p>

        {/* Actions */}
        <div className='auth-fallback-actions'>
          <button
            type='button'
            className='button button-primary'
            onClick={handleSignIn}
          >
            Sign in
          </button>

          {typeof onRetry === 'function' && (
            <button
              type='button'
              className='button button-secondary'
              onClick={onRetry}
              disabled={retrying}
            >
              {retrying ? 'Trying again...' : 'Try again'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export default AuthFallback