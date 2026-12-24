import React from 'react'
import { Link } from 'react-router-dom'

import { siteInfo } from '../../helpers/site'
const logo = new URL("../../images/logo.svg", import.meta.url).href;

const footerMenus = [
  {
    title: 'Shop',
    links: [
      { label: 'Mobiles', to: '/products?category=mobile' },
      { label: 'Laptops', to: '/products?category=laptop' },
      { label: 'Tablets', to: '/products?category=tablet' },
      { label: 'Audio', to: '/products?category=audio' },
      { label: 'Televisions', to: '/products?category=television' },
      { label: 'Small Appliances', to: '/products?category=small-appliance' },
      { label: 'Refrigerators', to: '/products?category=refrigerator' },
      { label: 'Air Conditioners', to: '/products?category=air-conditioner' }
    ]
  },
  {
    title: 'Customer Support',
    links: [
      { label: 'Help', to: '/help' },
      { label: 'Shipping', to: '/orders' },
      { label: 'Returns', to: '/returns' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
      { label: 'Social', to: '/social' }
    ]
  }
]

const socialLinks = [
  {
    name: 'Facebook',
    url: 'https://www.facebook.com/',
    icon: 'facebook'
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/',
    icon: 'instagram'
  },
  {
    name: 'YouTube',
    url: 'https://www.youtube.com/',
    icon: 'youtube'
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/',
    icon: 'linkedin'
  }
]

function SocialIcon ({ name }) {
  switch (name) {
    case 'facebook':
      return (
        <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
          <path d='M13.5 21v-8h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3V13h2.8v8h3.4Z' />
        </svg>
      )

    case 'instagram':
      return (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
          <rect x='3' y='3' width='18' height='18' rx='5' />
          <circle cx='12' cy='12' r='4' />
          <circle cx='17.5' cy='6.5' r='1' fill='currentColor' stroke='none' />
        </svg>
      )

    case 'youtube':
      return (
        <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
          <path d='M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z' />
        </svg>
      )

    case 'linkedin':
      return (
        <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
          <path d='M5.2 8.5H2.3V21h2.9V8.5ZM3.8 3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM21 13.2c0-3.2-1.7-4.7-4-4.7a3.5 3.5 0 0 0-3.1 1.7V8.5H11V21h2.9v-7c0-1.8.4-3 2.2-3 1.7 0 2 1.3 2 3.1V21H21v-7.8Z' />
        </svg>
      )

    default:
      return null
  }
}

function Footer () {
  const { siteName } = siteInfo

  return (
    <footer className='site-footer'>
      <div className='site-footer-container'>

        {/* Brand */}
        <div className='site-footer-brand'>
          <Link to='/' className='site-footer-logo'>
            <img src={logo} alt={siteName} />
          </Link>

          <p className='site-footer-tagline'>
            Smarter Choices. A Better Tomorrow.
          </p>

          <p className='site-footer-description'>
            Your one-stop shop for the latest electronics,
            home appliances and more. Great products,
            better experiences.
          </p>
        </div>

        {/* Menus */}
        {footerMenus.map((menu) => (
          <nav
            className='site-footer-menu'
            aria-label={menu.title}
            key={menu.title}
          >
            <h2 className='site-footer-heading'>
              {menu.title}
            </h2>

            <ul className='site-footer-links'>
              {menu.links.map((link) => (
                <li key={`${link.label}-${link.to}`}>
                  <Link to={link.to} className='site-footer-link'>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Social media */}
        <nav className='site-footer-social' aria-label='Social media'>
          {socialLinks.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target='_blank'
              rel='noopener noreferrer'
              className='site-footer-social-link'
              aria-label={social.name}
            >
              <SocialIcon name={social.icon} />
            </a>
          ))}
        </nav>
      </div>

      {/* Copyright */}
      <div className='site-footer-bottom'>
        <p>
          © {new Date().getFullYear()} {siteName}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer