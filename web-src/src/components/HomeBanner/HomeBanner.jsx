import React from 'react'
import { Link } from 'react-router-dom'

import './HomeBanner.css'

const homeBanner = new URL(
  '../../images/home-banner.webp',
  import.meta.url
).href
  
export default function HomeBanner() {
  return (
    <section className='home-banner'>
      <Link
        to='/category/mobiles'
        className='home-banner-link'
        aria-label='Shop latest smartphones'
      >
        <img
          src={homeBanner}
          alt='Latest smartphones and exciting offers'
          className='home-banner-image'
        />
      </Link>
    </section>
  )
}