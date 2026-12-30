import type {
  Billing,
  ChargingSession,
  Feedback,
  SlotBooking,
  Station,
  User,
  Vehicle,
} from '../types/models'

const today = new Date()
const fmt = (daysAgo: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().slice(0, 10)
}

export interface PreviewDatabase {
  users: User[]
  vehicles: Vehicle[]
  stations: Station[]
  bookings: SlotBooking[]
  sessions: ChargingSession[]
  bills: Billing[]
  feedbacks: Feedback[]
}

export const INITIAL_PREVIEW_DB: PreviewDatabase = {
  users: [
    {
      id: 1,
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@example.in',
      mobile: '9820145632',
      city: 'Bengaluru',
    },
    {
      id: 2,
      fullName: 'Ananya Nair',
      email: 'ananya.nair@example.in',
      mobile: '9845022184',
      city: 'Mumbai',
    },
    {
      id: 3,
      fullName: 'Rohan Kulkarni',
      email: 'rohan.k@example.in',
      mobile: '9765110923',
      city: 'Pune',
    },
  ],
  vehicles: [
    {
      id: 1,
      userId: 1,
      vehicleModel: 'Hyundai Ioniq 5',
      registrationNumber: 'KA 01 EV 4021',
      batteryCapacityKwh: 72.6,
      connectorType: 'CCS2',
    },
    {
      id: 2,
      userId: 1,
      vehicleModel: 'Tata Nexon EV Max',
      registrationNumber: 'KA 05 EQ 8840',
      batteryCapacityKwh: 40.5,
      connectorType: 'CCS2',
    },
    {
      id: 3,
      userId: 2,
      vehicleModel: 'MG ZS EV',
      registrationNumber: 'MH 02 EV 2910',
      batteryCapacityKwh: 50.3,
      connectorType: 'CCS2',
    },
    {
      id: 4,
      userId: 2,
      vehicleModel: 'BYD Atto 3',
      registrationNumber: 'MH 01 EZ 5514',
      batteryCapacityKwh: 60.5,
      connectorType: 'Type 2 AC',
    },
    {
      id: 5,
      userId: 3,
      vehicleModel: 'Kia EV6 GT-Line',
      registrationNumber: 'MH 12 EV 7702',
      batteryCapacityKwh: 77.4,
      connectorType: 'CCS2',
    },
  ],
  stations: [
    {
      id: 1,
      stationName: 'Indiranagar 100ft Hub',
      location: 'Indiranagar, Bengaluru',
      chargerType: 'CCS2',
      powerRatingKw: 180,
      ratePerUnit: 18.5,
      status: 'AVAILABLE',
    },
    {
      id: 2,
      stationName: 'BKC Glass Plaza',
      location: 'Bandra Kurla Complex, Mumbai',
      chargerType: 'CCS2',
      powerRatingKw: 240,
      ratePerUnit: 21.0,
      status: 'AVAILABLE',
    },
    {
      id: 3,
      stationName: 'Expressway Solar Canopy',
      location: 'Mumbai–Pune Expressway, Khalapur',
      chargerType: 'CCS2',
      powerRatingKw: 350,
      ratePerUnit: 23.5,
      status: 'AVAILABLE',
    },
    {
      id: 4,
      stationName: 'Whitefield Tech Courtyard',
      location: 'ITPL Main Rd, Bengaluru',
      chargerType: 'Type 2 AC',
      powerRatingKw: 22,
      ratePerUnit: 12.0,
      status: 'BUSY',
    },
    {
      id: 5,
      stationName: 'Kempegowda T2 Lounge',
      location: 'Airport Express, Devanahalli',
      chargerType: 'CCS2',
      powerRatingKw: 150,
      ratePerUnit: 20.0,
      status: 'AVAILABLE',
    },
    {
      id: 6,
      stationName: 'Lower Parel Pavilion',
      location: 'Senapati Bapat Marg, Mumbai',
      chargerType: 'CHAdeMO',
      powerRatingKw: 60,
      ratePerUnit: 16.5,
      status: 'MAINTENANCE',
    },
  ],
  bookings: [
    {
      id: 1,
      userId: 1,
      vehicleId: 1,
      stationId: 1,
      bookingDate: fmt(0),
      timeSlot: '10:00 - 11:00',
      bookingStatus: 'CONFIRMED',
    },
    {
      id: 2,
      userId: 1,
      vehicleId: 2,
      stationId: 2,
      bookingDate: fmt(1),
      timeSlot: '14:00 - 15:00',
      bookingStatus: 'COMPLETED',
    },
    {
      id: 3,
      userId: 2,
      vehicleId: 3,
      stationId: 3,
      bookingDate: fmt(0),
      timeSlot: '12:00 - 13:00',
      bookingStatus: 'CONFIRMED',
    },
    {
      id: 4,
      userId: 3,
      vehicleId: 5,
      stationId: 5,
      bookingDate: fmt(3),
      timeSlot: '18:00 - 19:00',
      bookingStatus: 'COMPLETED',
    },
    {
      id: 5,
      userId: 1,
      vehicleId: 1,
      stationId: 3,
      bookingDate: fmt(5),
      timeSlot: '08:00 - 09:00',
      bookingStatus: 'COMPLETED',
    },
    {
      id: 6,
      userId: 2,
      vehicleId: 4,
      stationId: 4,
      bookingDate: fmt(2),
      timeSlot: '16:00 - 17:00',
      bookingStatus: 'CANCELLED',
    },
  ],
  sessions: [
    {
      id: 1,
      bookingId: 1,
      vehicleId: 1,
      stationId: 1,
      unitsConsumed: 34.2,
      durationMinutes: 22,
      sessionStatus: 'IN_PROGRESS',
    },
    {
      id: 2,
      bookingId: 2,
      vehicleId: 2,
      stationId: 2,
      unitsConsumed: 28.4,
      durationMinutes: 36,
      sessionStatus: 'COMPLETED',
    },
    {
      id: 3,
      bookingId: 4,
      vehicleId: 5,
      stationId: 5,
      unitsConsumed: 52.0,
      durationMinutes: 31,
      sessionStatus: 'COMPLETED',
    },
    {
      id: 4,
      bookingId: 5,
      vehicleId: 1,
      stationId: 3,
      unitsConsumed: 46.8,
      durationMinutes: 24,
      sessionStatus: 'COMPLETED',
    },
  ],
  bills: [
    {
      id: 1,
      userId: 1,
      sessionId: 2,
      totalAmount: 596.4,
      paymentMode: 'UPI',
      billingDate: fmt(1),
      paymentStatus: 'PAID',
    },
    {
      id: 2,
      userId: 3,
      sessionId: 3,
      totalAmount: 1040.0,
      paymentMode: 'CARD',
      billingDate: fmt(3),
      paymentStatus: 'PAID',
    },
    {
      id: 3,
      userId: 1,
      sessionId: 4,
      totalAmount: 1099.8,
      paymentMode: 'NET_BANKING',
      billingDate: fmt(5),
      paymentStatus: 'PENDING',
    },
  ],
  feedbacks: [
    {
      id: 1,
      userId: 1,
      stationId: 2,
      sessionId: 2,
      rating: 5,
      comments:
        'Pulled a steady 185 kW right away. Covered canopy stayed cool and the bays were spotless.',
      feedbackDate: fmt(1),
    },
    {
      id: 2,
      userId: 3,
      stationId: 5,
      sessionId: 3,
      rating: 5,
      comments:
        'Effortless pre-pickup top-up before heading out on the expressway. Clean seating lounge nearby.',
      feedbackDate: fmt(3),
    },
    {
      id: 3,
      userId: 1,
      stationId: 3,
      sessionId: 4,
      rating: 4,
      comments:
        'Zero queue on the weekend morning run. Cable reach is generous even for rear-port SUVs.',
      feedbackDate: fmt(5),
    },
    {
      id: 4,
      userId: 2,
      stationId: 1,
      sessionId: 1,
      rating: 5,
      comments:
        'Reliable handshake on first plug-in and transparent pricing per kWh. Best urban hub in east Bengaluru.',
      feedbackDate: fmt(2),
    },
  ],
}

export const TIME_SLOTS = [
  '06:00 - 07:00',
  '07:00 - 08:00',
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '14:00 - 15:00',
  '16:00 - 17:00',
  '18:00 - 19:00',
  '20:00 - 21:00',
  '22:00 - 23:00',
]

export const CHARGER_TYPES = ['CCS2', 'Type 2 AC', 'CHAdeMO'] as const
export const PAYMENT_MODES = ['UPI', 'CARD', 'WALLET', 'NET_BANKING'] as const
