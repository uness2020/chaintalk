import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { LangProvider } from './context/LangContext.jsx'
import { WalletProvider } from './context/WalletContext.jsx'
import { SocketProvider } from './context/SocketContext.jsx'
import LoginPage from './screens/LoginPage.jsx'
import Dashboard from './screens/Dashboard.jsx'
import Conversations from './screens/Conversations.jsx'
import Company from './screens/Company.jsx'
import Products from './screens/Products.jsx'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LangProvider>
          <WalletProvider>
            <SocketProvider>
              <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route
                  path="/*"
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="chat" element={<Conversations />} />
                  <Route path="products" element={<Products />} />
                  <Route path="company" element={<Company />} />
                </Route>
                <Route path="/*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </SocketProvider>
          </WalletProvider>
        </LangProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
