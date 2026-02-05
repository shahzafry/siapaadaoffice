import type { LeaveRecord } from "../types";

export const generateGoogleCalendarLink = (leave: LeaveRecord) => {
    const startDate = leave.startDate.replace(/-/g, '');
    const endDate = leave.endDate.replace(/-/g, '');

    const details = encodeURIComponent(`Reason: ${leave.reason}`);
    const text = encodeURIComponent(`Leave: ${leave.userName} (${leave.type})`);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${startDate}/${endDate}&details=${details}`;
};
