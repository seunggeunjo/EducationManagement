'use client'

import { useState } from 'react'

interface MultiSelectProps {
  label: string
  options: { value: string; label: string }[]
  selectedValues: string[]
  onChange: (values: string[]) => void
  required?: boolean
}

export default function MultiSelect({ label, options, selectedValues, onChange, required = false }: MultiSelectProps) {
  const toggleValue = (value: string) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter(v => v !== value))
    } else {
      onChange([...selectedValues, value])
    }
  }

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label} {required && '*'}
      </label>
      <div className="border border-gray-300 rounded-lg p-3 bg-white">
        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const isSelected = selectedValues.includes(option.value)
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleValue(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isSelected && <span className="mr-1">✓</span>}
                {option.label}
              </button>
            )
          })}
        </div>
        {selectedValues.length === 0 && (
          <p className="text-sm text-gray-400 mt-2">선택된 항목이 없습니다</p>
        )}
        {selectedValues.length > 0 && (
          <p className="text-sm text-blue-600 mt-2">
            {selectedValues.length}개 선택됨: {selectedValues.join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}
