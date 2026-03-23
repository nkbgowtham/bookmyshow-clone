import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBookingStore, selectTotalAmount } from '@/stores/bookingStore'
import { useInitiatePayment, usePaymentCallback } from '@/hooks/usePayments'
import MockPaymentForm from '@/components/payment/MockPaymentForm'
import PaymentSummary from '@/components/payment/PaymentSummary'
import PaymentSuccess from '@/components/payment/PaymentSuccess'
import PaymentFailed from '@/components/payment/PaymentFailed'
import LoadingSpinner from '@/components/common/LoadingSpinner'

type PaymentState = 'idle' | 'processing' | 'success' | 'failed'

export default function PaymentPage() {
  const navigate = useNavigate()
  const { bookingId, bookingRef, selectedMovie, selectedShowtime } = useBookingStore()
  const totalAmount = useBookingStore(selectTotalAmount)
  const initiatePayment = useInitiatePayment()
  const paymentCallback = usePaymentCallback()
  const [paymentState, setPaymentState] = useState<PaymentState>('idle')

  if (!bookingId || !bookingRef) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-gray-400 mb-4">No payment in progress.</p>
        <button onClick={() => void navigate('/')} className="text-brand-red hover:underline">
          Browse Movies
        </button>
      </div>
    )
  }

  const showtime = selectedShowtime
    ? new Date(selectedShowtime.startTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : ''

  const handlePay = () => {
    setPaymentState('processing')
    initiatePayment.mutate(
      { bookingId: bookingId },
      {
        onSuccess: (data) => {
          const ref = data.payment.gatewayRef ?? `GW-${Date.now()}`
          paymentCallback.mutate(
            { gatewayRef: ref, status: 'SUCCESS', transaction_id: `TXN-${Date.now()}` },
            {
              onSuccess: () => setPaymentState('success'),
              onError: () => setPaymentState('failed'),
            }
          )
        },
        onError: () => setPaymentState('failed'),
      }
    )
  }

  if (paymentState === 'success') {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <PaymentSuccess bookingRef={bookingRef} />
      </div>
    )
  }

  if (paymentState === 'failed') {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <PaymentFailed onRetry={() => setPaymentState('idle')} />
      </div>
    )
  }

  if (paymentState === 'processing') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <LoadingSpinner size="lg" className="mb-4" />
        <p className="text-white font-semibold">Processing payment...</p>
        <p className="text-gray-400 text-sm mt-2">Please do not close this page.</p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-white font-bold text-2xl mb-6">Complete Payment</h1>

      <PaymentSummary
        bookingRef={bookingRef}
        amount={totalAmount}
        movieTitle={selectedMovie?.title ?? ''}
        showtime={showtime}
      />

      <MockPaymentForm
        amount={totalAmount}
        isProcessing={false}
        onPay={handlePay}
      />
    </div>
  )
}
