import React from 'react'
import { Outlet } from 'react-router-dom'

import { getAuthCookie } from '../../helpers/cookies'
import AuthFallback from '../AuthFallback/AuthFallback'

export default function AuthGuard() {
  const token = getAuthCookie()

  if (!token) {
    return <AuthFallback />
  }

  return <Outlet />
}