import React from 'react'
import { useNavigate } from 'react-router-dom'

import Button from '../../components/Button'

import './ComingSoon.css'

const pageContent = {
  wishlist: {
    title: 'Wishlist Coming Soon',
    description:
      'Save your favorite products and keep everything you love in one place.'
  },
  cart: {
    title: 'Shopping Cart Coming Soon',
    description:
      'A smoother checkout experience is on its way. Stay tuned!'
  },
  help: {
    title: 'Help Center Coming Soon',
    description:
      'We’re working on making it easier to find answers and get support.'
  },
  returns: {
    title: 'Returns Coming Soon',
    description:
      'Easy returns and hassle-free shopping are coming your way.'
  },
  orders: {
    title: 'My Orders Coming Soon',
    description:
      'Soon you’ll be able to track and manage your orders in one place.'
  },
  terms: {
    title: 'Terms & Conditions Coming Soon',
    description:
      'Our terms and conditions page is being prepared.'
  },
  privacy: {
    title: 'Privacy Policy Coming Soon',
    description:
      'We’re preparing clear information about how your data is handled.'
  },
  social: {
    title: 'Connect With Us Coming Soon',
    description:
      'Our social community experience is on its way.'
  }
}

export default function ComingSoon({ type = 'help' }) {
  const navigate = useNavigate()

  const content = pageContent[type] || pageContent.help

  return (
    <main className='coming-soon-page'>
      <section
        className='coming-soon-content'
        aria-labelledby='coming-soon-title'
      >
        <div className='coming-soon-icon' aria-hidden='true'>
          <svg
            viewBox='0 0 64 64'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <circle
              cx='32'
              cy='32'
              r='25'
              stroke='currentColor'
              strokeWidth='3'
            />

            <path
              d='M32 17V33L43 39'
              stroke='currentColor'
              strokeWidth='3'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          </svg>
        </div>

        <h1
          id='coming-soon-title'
          className='coming-soon-title'
        >
          {content.title}
        </h1>

        <p className='coming-soon-description'>
          {content.description}
        </p>

        <div className='coming-soon-actions'>
          <Button
            type='button'
            variant='primary'
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </Button>
        </div>
      </section>
    </main>
  )
}