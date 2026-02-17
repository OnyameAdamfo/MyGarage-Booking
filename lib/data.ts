export interface Appointment {
    id: string;
    clientName: string;
    service: string;
    time: string;
    duration: string;
    status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
    notes?: string;
    clientHistory?: string[];
}

export const MOCK_APPOINTMENTS: Appointment[] = [
    {
        id: '1',
        clientName: 'James Mitchell',
        service: 'Full Service & MOT',
        time: '09:00',
        duration: '120 min',
        status: 'confirmed',
        notes: 'BMW 320d - Customer mentioned slight judder when braking. Check front discs.',
        clientHistory: ['15 Jan: Oil Change', '10 Nov: Tyre Replacement x4']
    },
    {
        id: '2',
        clientName: 'Sarah Williams',
        service: 'Diagnostic Check',
        time: '10:30',
        duration: '60 min',
        status: 'pending',
        notes: 'Engine management light on. VW Golf 2019.',
        clientHistory: ['New Customer']
    },
    {
        id: '3',
        clientName: 'David Patel',
        service: 'Brake Pad Replacement',
        time: '13:00',
        duration: '90 min',
        status: 'confirmed',
        notes: 'Front pads only. Ford Focus 2021.',
        clientHistory: ['05 Feb: Annual MOT']
    },
    {
        id: '4',
        clientName: 'Emma Clarke',
        service: 'Tyre Fitting x4',
        time: '14:30',
        duration: '60 min',
        status: 'confirmed',
        notes: 'Michelin Pilot Sport 4 - 225/45 R17. Audi A3.',
        clientHistory: ['Regular since 2023']
    }
];
