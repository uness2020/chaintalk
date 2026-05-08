import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'

export default function OnboardingPage() {
  const { updateUser } = useAuth()
  const { account, formatAddress } = useWallet()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    businessDescription: '',
    role: 'buyer', // buyer or seller
    industry: '',
    location: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Update user profile with onboarding data
      await updateUser({
        name: formData.name,
        business_name: formData.businessName,
        business_description: formData.businessDescription,
        role: formData.role,
        industry: formData.industry,
        location: formData.location,
        onboarded: true
      })

      // Redirect to main app
      navigate('/chat')
    } catch (err) {
      setError('Failed to save profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-blue rounded-xl mb-4">
            <span className="text-white font-bold text-xl">CT</span>
          </div>
          <h1 className="text-xl font-medium text-text-primary">Complete Your Profile</h1>
          <p className="text-sm text-text-muted mt-1">
            Connected Wallet: {formatAddress(account)}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-text-primary">Personal Information</h3>

            <div>
              <label className="label">Full Name *</label>
              <input
                className="input"
                type="text"
                value={formData.name}
                onChange={e => handleInputChange('name', e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          {/* Business Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-text-primary">Business Information</h3>

            <div>
              <label className="label">Business Name *</label>
              <input
                className="input"
                type="text"
                value={formData.businessName}
                onChange={e => handleInputChange('businessName', e.target.value)}
                placeholder="Your company name"
                required
              />
            </div>

            <div>
              <label className="label">Business Description</label>
              <textarea
                className="input min-h-[80px] resize-none"
                value={formData.businessDescription}
                onChange={e => handleInputChange('businessDescription', e.target.value)}
                placeholder="Brief description of your business..."
                rows={3}
              />
            </div>

            <div>
              <label className="label">Industry</label>
              <select
                className="input"
                value={formData.industry}
                onChange={e => handleInputChange('industry', e.target.value)}
              >
                <option value="">Select industry</option>
                <option value="technology">Technology</option>
                <option value="manufacturing">Manufacturing</option>
                <option value="retail">Retail</option>
                <option value="services">Services</option>
                <option value="finance">Finance</option>
                <option value="healthcare">Healthcare</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="label">Location</label>
              <input
                className="input"
                type="text"
                value={formData.location}
                onChange={e => handleInputChange('location', e.target.value)}
                placeholder="City, Country"
              />
            </div>
          </div>

          {/* Role Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-text-primary">Your Role</h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleInputChange('role', 'buyer')}
                className={`p-4 rounded-lg border transition-all ${
                  formData.role === 'buyer'
                    ? 'border-brand-blue bg-blue-500/10 text-blue-300'
                    : 'border-[#2d3039] text-text-muted hover:border-text-secondary'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🛒</div>
                  <div className="font-medium text-sm">Buyer</div>
                  <div className="text-xs opacity-70">Purchase goods & services</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleInputChange('role', 'seller')}
                className={`p-4 rounded-lg border transition-all ${
                  formData.role === 'seller'
                    ? 'border-brand-blue bg-blue-500/10 text-blue-300'
                    : 'border-[#2d3039] text-text-muted hover:border-text-secondary'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🏪</div>
                  <div className="font-medium text-sm">Seller</div>
                  <div className="text-xs opacity-70">Sell goods & services</div>
                </div>
              </button>
            </div>
          </div>

          {error && <p className="text-red-400 text-xs text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading || !formData.name.trim() || !formData.businessName.trim()}
            className="btn-primary w-full py-3 text-sm mt-6"
          >
            {loading ? 'Saving Profile...' : 'Complete Setup'}
          </button>
        </form>

        <p className="text-center text-text-muted text-[11px] mt-6">
          This information helps us personalize your ChainTalk B2B experience
        </p>
      </div>
    </div>
  )
}
