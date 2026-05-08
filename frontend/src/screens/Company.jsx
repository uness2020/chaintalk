import React, { useState } from 'react'
import { useWallet } from '../context/WalletContext.jsx'

export default function Company() {
  const { account, formatAddress } = useWallet()
  const [companyData, setCompanyData] = useState({
    name: '',
    description: '',
    industry: '',
    website: '',
    email: '',
    phone: '',
    address: '',
    logo: null
  })

  const [isEditing, setIsEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setCompanyData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = () => {
    // TODO: Save to backend
    setSaved(true)
    setIsEditing(false)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Company Profile</h2>
          <p className="text-sm text-text-muted">Manage your business information</p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {/* Profile Card */}
      <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
        <div className="flex items-start gap-6">
          {/* Logo */}
          <div className="w-32 h-32 bg-brand-blue/20 rounded-xl flex items-center justify-center border-2 border-dashed border-brand-blue/40">
            {companyData.logo ? (
              <img src={companyData.logo} alt="Logo" className="w-full h-full object-cover rounded-lg" />
            ) : (
              <div className="text-center">
                <span className="text-4xl">🏢</span>
                <p className="text-xs text-text-muted mt-2">Upload Logo</p>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1">Company Name</label>
                  <input
                    type="text"
                    name="name"
                    value={companyData.name}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                    placeholder="Enter company name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
                  <textarea
                    name="description"
                    value={companyData.description}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                    placeholder="Describe your business"
                  />
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold text-text-primary">
                  {companyData.name || 'Your Company Name'}
                </h3>
                <p className="text-text-muted mt-1">
                  {companyData.description || 'No description provided'}
                </p>
                <div className="flex items-center gap-2 mt-3">
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                    Verified Business
                  </span>
                  <span className="text-xs text-text-muted">
                    {formatAddress(account)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isEditing ? (
            <>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Industry</label>
                <input
                  type="text"
                  name="industry"
                  value={companyData.industry}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                  placeholder="e.g., Manufacturing, Technology"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Website</label>
                <input
                  type="url"
                  name="website"
                  value={companyData.website}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                  placeholder="https://yourcompany.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={companyData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                  placeholder="contact@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={companyData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                  placeholder="+1 234 567 890"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-1">Address</label>
                <input
                  type="text"
                  name="address"
                  value={companyData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                  placeholder="Business address"
                />
              </div>
            </>
          ) : (
            <>
              <div className="p-3 bg-bg-tertiary rounded-lg">
                <p className="text-xs text-text-muted">Industry</p>
                <p className="text-sm text-text-primary">{companyData.industry || 'Not specified'}</p>
              </div>
              <div className="p-3 bg-bg-tertiary rounded-lg">
                <p className="text-xs text-text-muted">Website</p>
                <p className="text-sm text-brand-blue">{companyData.website || 'Not specified'}</p>
              </div>
              <div className="p-3 bg-bg-tertiary rounded-lg">
                <p className="text-xs text-text-muted">Email</p>
                <p className="text-sm text-text-primary">{companyData.email || 'Not specified'}</p>
              </div>
              <div className="p-3 bg-bg-tertiary rounded-lg">
                <p className="text-xs text-text-muted">Phone</p>
                <p className="text-sm text-text-primary">{companyData.phone || 'Not specified'}</p>
              </div>
              <div className="md:col-span-2 p-3 bg-bg-tertiary rounded-lg">
                <p className="text-xs text-text-muted">Address</p>
                <p className="text-sm text-text-primary">{companyData.address || 'Not specified'}</p>
              </div>
            </>
          )}
        </div>

        {isEditing && (
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Save Changes
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 bg-bg-tertiary text-text-primary rounded-lg hover:bg-[#2d3039] transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {saved && (
          <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
            <p className="text-sm text-green-400">Company profile saved successfully!</p>
          </div>
        )}
      </div>

      {/* Verification Status */}
      <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Verification Status</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-bg-tertiary rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-green-400">✅</span>
              <div>
                <p className="text-sm font-medium text-text-primary">Wallet Verified</p>
                <p className="text-xs text-text-muted">Connected wallet is authorized</p>
              </div>
            </div>
            <span className="text-xs text-green-400">Verified</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-bg-tertiary rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-yellow-400">⏳</span>
              <div>
                <p className="text-sm font-medium text-text-primary">Business Verification</p>
                <p className="text-xs text-text-muted">Pending business document verification</p>
              </div>
            </div>
            <span className="text-xs text-yellow-400">Pending</span>
          </div>
        </div>
      </div>
    </div>
  )
}
