export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED'

export interface Payment {
  id: number
  bookingId: number
  amount: number
  status: PaymentStatus
  gatewayRef?: string
  createdAt: string
  updatedAt?: string
}
