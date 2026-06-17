'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/lib/auth-context'
import { ApiError } from '@/lib/api-client'

// Password validation rules
const PASSWORD_RULES = {
  minLength: 8,
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  digit: /\d/,
  special: /[!@#$%^&*(),.?":{}|<>]/,
}

interface PasswordValidation {
  isValid: boolean
  errors: string[]
}

function validatePassword(password: string): PasswordValidation {
  const errors: string[] = []

  if (password.length < PASSWORD_RULES.minLength) {
    errors.push(`At least ${PASSWORD_RULES.minLength} characters`)
  }
  if (!PASSWORD_RULES.uppercase.test(password)) {
    errors.push('At least one uppercase letter')
  }
  if (!PASSWORD_RULES.lowercase.test(password)) {
    errors.push('At least one lowercase letter')
  }
  if (!PASSWORD_RULES.digit.test(password)) {
    errors.push('At least one digit')
  }
  if (!PASSWORD_RULES.special.test(password)) {
    errors.push('At least one special character')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

export default function SignupPage() {
  const router = useRouter()
  const { signup, isLoading: authLoading, error: authError, clearError, isAuthenticated } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordValidation, setPasswordValidation] = useState<PasswordValidation>({
    isValid: false,
    errors: [],
  })

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      router.push('/sessions')
    }
  }, [isAuthenticated, authLoading, router])

  // Clear errors when user starts typing
  useEffect(() => {
    if (Object.keys(errors).length > 0 || authError) {
      setErrors({})
      clearError()
    }
  }, [formData.name, formData.email, formData.password, formData.confirmPassword])

  // Validate password as user types
  useEffect(() => {
    if (formData.password) {
      setPasswordValidation(validatePassword(formData.password))
    }
  }, [formData.password])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters'
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address'
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (!passwordValidation.isValid) {
      newErrors.password = 'Password does not meet requirements'
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    // Terms validation
    if (!termsAccepted) {
      newErrors.terms = 'You must accept the terms and privacy policy'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const getErrorMessage = (err: unknown): string => {
    if (err instanceof ApiError) {
      // Match backend error messages
      if (err.statusCode === 409) {
        return 'This email is already registered. Please log in or use a different email.'
      }
      if (err.statusCode === 400) {
        // Check for specific validation errors
        if (err.message.includes('Invalid email') || err.message.includes('invalid email')) {
          return 'Invalid email address. Please provide a valid email.'
        }
        if (err.message.includes('password') || err.message.includes('Password')) {
          return 'Password does not meet security requirements.'
        }
        return err.message || 'Signup failed. Please check your details.'
      }
      // Return backend error message if available
      return err.message || 'Signup failed. Please try again.'
    }
    return err instanceof Error ? err.message : 'Signup failed. Please try again.'
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      await signup(formData.name, formData.email, formData.password)
    } catch (err) {
      setErrors({ submit: getErrorMessage(err) })
    } finally {
      setIsLoading(false)
    }
  }

  const isFormValid =
    formData.name &&
    formData.email &&
    passwordValidation.isValid &&
    formData.password === formData.confirmPassword &&
    termsAccepted &&
    !isLoading

  const loading = isLoading || authLoading

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">FX PRO</h1>
          <p className="text-sm text-muted-foreground">Trading Journal & Analytics</p>
        </div>

        {/* Signup Card */}
        <Card className="border border-border bg-card p-6 md:p-8">
          <h2 className="text-xl font-semibold text-foreground mb-6">Create Account</h2>

          {/* Error Messages */}
          {(errors.submit || authError) && (
            <Alert className="mb-4 border-red-200 bg-red-50">
              <AlertDescription className="text-red-800">
                {errors.submit || authError}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Full Name Input */}
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-foreground">
                Full Name
              </label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                disabled={loading}
                className={`h-10 ${errors.name ? 'border-red-500' : ''}`}
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                className={`h-10 ${errors.email ? 'border-red-500' : ''}`}
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  className={`h-10 pr-10 ${errors.password ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>

              {/* Password Requirements */}
              {formData.password && (
                <div className="mt-2 space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Password requirements:</p>
                  <div className="space-y-1">
                    {[
                      { rule: `At least ${PASSWORD_RULES.minLength} characters`, met: formData.password.length >= PASSWORD_RULES.minLength },
                      { rule: 'One uppercase letter', met: PASSWORD_RULES.uppercase.test(formData.password) },
                      { rule: 'One lowercase letter', met: PASSWORD_RULES.lowercase.test(formData.password) },
                      { rule: 'One digit', met: PASSWORD_RULES.digit.test(formData.password) },
                      { rule: 'One special character', met: PASSWORD_RULES.special.test(formData.password) },
                    ].map((req) => (
                      <p
                        key={req.rule}
                        className={`text-xs ${
                          req.met ? 'text-green-600' : 'text-muted-foreground'
                        }`}
                      >
                        {req.met ? '✓' : '○'} {req.rule}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {errors.password && <p className="text-xs text-red-500 mt-2">{errors.password}</p>}
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                Confirm Password
              </label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                  className={`h-10 pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showConfirmPassword ? '🙈' : '👁'}
                </button>
              </div>
              {formData.confirmPassword && formData.password === formData.confirmPassword && (
                <p className="text-xs text-green-600">✓ Passwords match</p>
              )}
              {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword}</p>}
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2 pt-2">
              <input
                type="checkbox"
                id="terms"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                disabled={loading}
                className="w-4 h-4 rounded border border-border bg-background cursor-pointer mt-0.5"
              />
              <label htmlFor="terms" className="text-xs text-muted-foreground cursor-pointer">
                I agree to the{' '}
                <Link href="/terms" className="text-primary hover:underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
              </label>
            </div>
            {errors.terms && <p className="text-xs text-red-500">{errors.terms}</p>}

            {/* Signup Button */}
            <Button
              type="submit"
              disabled={!isFormValid}
              className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-md mt-6 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Spinner size="sm" />}
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">OR</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Social Signup Buttons */}
          <div className="space-y-2">
            <Button
              type="button"
              disabled={loading}
              variant="outline"
              className="w-full h-10 border border-border hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10" strokeWidth="2" />
              </svg>
              Sign up with Google
            </Button>
          </div>
        </Card>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-primary font-semibold hover:underline transition-colors">
            Sign in
          </Link>
        </p>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-muted-foreground">
          © 2024 FX Pro. All rights reserved.
        </p>
      </div>
    </div>
  )
}
