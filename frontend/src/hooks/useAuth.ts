'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { isClientLoggedIn, isAdminLoggedIn } from '@/lib/auth'

export function useClientAuth() {
  const router = useRouter()
  useEffect(() => {
    if (!isClientLoggedIn()) router.push('/auth/login-client')
  }, [router])
}

export function useAdminAuth() {
  const router = useRouter()
  useEffect(() => {
    if (!isAdminLoggedIn()) router.push('/auth/login-admin')
  }, [router])
}
