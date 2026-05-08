import React from 'react'
import { useLang } from '../context/LangContext.jsx'

const STEPS = ['ep_funded', 'ep_shipped', 'ep_received', 'ep_released']

export default function EscrowProgress({ currentStep = 0, contractRef = '' }) {
  const { t } = useLang()

  return (
    <div className="bg-bg-primary border border-purple-500/30 rounded-lg p-3">
      {contractRef && (
        <div className="text-[11px] font-medium text-purple-300 mb-3">
          Escrow · {contractRef}
        </div>
      )}
      <div className="flex items-center">
        {STEPS.map((step, i) => (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center flex-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border-[1.5px] mb-1 font-medium ${
                i < currentStep
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : i === currentStep
                  ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                  : 'bg-bg-elevated border-[#2d3039] text-text-muted'
              }`}>
                {i < currentStep ? '✓' : i + 1}
              </div>
              <span className={`text-[9px] text-center leading-tight ${i <= currentStep ? 'text-text-secondary' : 'text-text-muted'}`}>
                {t(step)}
              </span>
            </div>
            {i < 3 && (
              <div className={`flex-1 h-px mb-4 mx-0.5 ${i < currentStep - 1 ? 'bg-indigo-600' : 'bg-[#2d3039]'}`} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}
