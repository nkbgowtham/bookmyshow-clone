import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import { Payment } from '@/types/payment'

interface InitiatePaymentRequest {
  bookingId: number
}

interface InitiatePaymentResponse {
  payment: Payment
  payment_url: string
}

export const useInitiatePayment = () => {
  const qc = useQueryClient()
  return useMutation<InitiatePaymentResponse, Error, InitiatePaymentRequest>({
    mutationFn: async (data) => {
      const res = await api.post<InitiatePaymentResponse>('/payments/initiate', data)
      return res.data
    },
    onSuccess: (data) => {
      void qc.invalidateQueries({ queryKey: ['paymentStatus', data.payment.bookingId] })
    },
  })
}

interface PaymentCallbackRequest {
  gatewayRef: string
  status: 'SUCCESS' | 'FAILED'
  transaction_id: string
}

export const usePaymentCallback = () => {
  const qc = useQueryClient()
  return useMutation<{ success: boolean }, Error, PaymentCallbackRequest>({
    mutationFn: async (data) => {
      const res = await api.post<{ success: boolean }>('/payments/callback', data)
      return res.data
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['bookings'] })
    },
  })
}

export const usePaymentStatus = (bookingId: number) =>
  useQuery<Payment>({
    queryKey: ['paymentStatus', bookingId],
    queryFn: async () => {
      const res = await api.get<{ payment: Payment }>(`/payments/${bookingId}/status`)
      return res.data.payment
    },
    enabled: !!bookingId,
  })
