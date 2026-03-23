import { useState } from 'react'

interface Props {
  amount: number
  isProcessing: boolean
  onPay: () => void
}

export default function MockPaymentForm({ amount, isProcessing, onPay }: Props) {
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')

  const formatCard = (val: string) => {
    return val.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
  }

  const formatExpiry = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 4)
    if (cleaned.length >= 3) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`
    return cleaned
  }

  const isValid =
    cardNumber.replace(/\s/g, '').length === 16 &&
    expiry.length === 5 &&
    cvv.length === 3

  return (
    <div className="bg-gray-800 rounded-xl p-6 space-y-4">
      <h3 className="text-white font-semibold">Payment Details</h3>
      <p className="text-gray-400 text-sm">Enter any valid-looking card details (mock mode)</p>

      <div>
        <label className="block text-gray-400 text-sm mb-1">Card Number</label>
        <input
          type="text"
          value={cardNumber}
          onChange={(e) => setCardNumber(formatCard(e.target.value))}
          placeholder="1234 5678 9012 3456"
          className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red font-mono"
          maxLength={19}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-400 text-sm mb-1">Expiry (MM/YY)</label>
          <input
            type="text"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            placeholder="MM/YY"
            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red font-mono"
            maxLength={5}
          />
        </div>
        <div>
          <label className="block text-gray-400 text-sm mb-1">CVV</label>
          <input
            type="password"
            value={cvv}
            onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
            placeholder="***"
            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red font-mono"
            maxLength={3}
          />
        </div>
      </div>

      <button
        onClick={onPay}
        disabled={!isValid || isProcessing}
        className="w-full bg-brand-red text-white py-3 rounded-xl font-bold text-lg hover:bg-red-700 transition-colors disabled:opacity-40"
      >
        {isProcessing ? 'Processing...' : `Pay ₹${amount}`}
      </button>
    </div>
  )
}
