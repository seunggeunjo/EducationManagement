'use client'

interface LoadingProps {
  fullScreen?: boolean
  message?: string
}

export default function Loading({ fullScreen = true, message = '로딩 중...' }: LoadingProps) {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
        <div className="bg-white rounded-3xl shadow-2xl p-12 flex flex-col items-center gap-6 animate-scaleIn max-w-md">
          {/* Modern Spinner with Gradient */}
          <div className="relative w-24 h-24">
            {/* Outer ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-400 to-blue-600 opacity-20"></div>

            {/* Spinning gradient ring */}
            <svg className="absolute inset-0 w-24 h-24 animate-spin" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="spinner-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#60a5fa" />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="url(#spinner-gradient)"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="263"
                strokeDashoffset="66"
              />
            </svg>

            {/* Inner pulsing circle */}
            <div className="absolute inset-[24px] rounded-full bg-gradient-to-br from-blue-500 to-blue-600 animate-pulse shadow-lg"></div>
            <div className="absolute inset-[28px] rounded-full bg-white"></div>

            {/* Center dot */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-4 h-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full animate-ping"></div>
            </div>
          </div>

          {/* Message */}
          <div className="text-center space-y-3">
            <p className="text-xl font-bold text-gray-800">{message}</p>

            {/* Animated dots */}
            <div className="flex justify-center gap-2">
              <div
                className="w-2.5 h-2.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-bounce"
                style={{ animationDelay: '0s', animationDuration: '1s' }}
              ></div>
              <div
                className="w-2.5 h-2.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-bounce"
                style={{ animationDelay: '0.15s', animationDuration: '1s' }}
              ></div>
              <div
                className="w-2.5 h-2.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-bounce"
                style={{ animationDelay: '0.3s', animationDuration: '1s' }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Inline loading (smaller, subtle)
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative w-16 h-16">
        <svg className="absolute inset-0 w-16 h-16 animate-spin" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="spinner-gradient-small" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="url(#spinner-gradient-small)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="251"
            strokeDashoffset="63"
          />
        </svg>
      </div>
      <p className="mt-4 text-base font-semibold text-gray-700 animate-pulse">{message}</p>
    </div>
  )
}
