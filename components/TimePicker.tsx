'use client'

import { useState, useEffect, useRef } from 'react'

interface TimePickerProps {
  value: string // "HH:mm" format
  onChange: (value: string) => void
  label?: string
  required?: boolean
}

export default function TimePicker({ value, onChange, label, required = false }: TimePickerProps) {
  const [hour, setHour] = useState('09')
  const [minute, setMinute] = useState('00')
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (value) {
      const [h, m] = value.split(':')
      setHour(h || '09')
      setMinute(m || '00')
    }
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleTimeSelect = (newHour: string, newMinute: string) => {
    setHour(newHour)
    setMinute(newMinute)
    onChange(`${newHour}:${newMinute}`)
    setIsOpen(false)
  }

  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
  const minutes = ['00', '10', '20', '30', '40', '50']

  return (
    <div ref={dropdownRef} className="relative">
      {label && (
        <label className="block text-base font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 text-left text-gray-900 text-base bg-white border border-gray-300 rounded-lg hover:border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-medium">{hour}:{minute}</span>
        </span>
        <svg className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden">
          <div className="grid grid-cols-2 divide-x divide-gray-200">
            {/* 시간 선택 */}
            <div className="p-2">
              <div className="text-xs font-semibold text-gray-600 mb-2 px-2">시</div>
              <div className="max-h-48 overflow-y-auto">
                {hours.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleTimeSelect(h, minute)}
                    className={`w-full px-3 py-2 text-sm text-left rounded-md transition-colors ${
                      h === hour
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-gray-700 hover:bg-blue-50'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* 분 선택 */}
            <div className="p-2">
              <div className="text-xs font-semibold text-gray-600 mb-2 px-2">분</div>
              <div className="max-h-48 overflow-y-auto">
                {minutes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleTimeSelect(hour, m)}
                    className={`w-full px-3 py-2 text-sm text-left rounded-md transition-colors ${
                      m === minute
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-gray-700 hover:bg-blue-50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
