export type LeaveType = 'Annual' | 'Medical' | 'Emergency' | 'Unpaid' | 'Replace Leave';

export type VenueType = 'Hall' | 'HQ Meeting Room' | 'Lounge' | 'Site Visit';

export interface LeaveBalance {
    al: number;      // Annual Leave
    el: number;      // Emergency Leave
    mc: number;      // Medical Certificate
    paternity: number;
    replace: number; // Replace Leave
}

export interface LeaveRecord {
    id: string;
    userId: string;
    userName: string;
    startDate: string; // ISO Date string
    endDate: string; // ISO Date string
    type: LeaveType;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    avatarColor?: string;
    days: number; // Leave duration in days (min 0.5, step 0.5)
}

export interface AvailabilityRecord {
    id: string;
    userId: string;
    userName: string;
    date: string; // ISO Date string
    startTime: string; // HH:mm format
    endTime: string; // HH:mm format
    venue: VenueType;
    reason: string;
    avatarColor?: string;
}

export interface User {
    id: string;
    name: string;
    avatarColor: string;
}
