import { CalendarEventItem, LocationTag } from '../types';

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: any }) => void;
          }) => {
            requestAccessToken: (options?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

export const DEMO_CALENDAR_EVENTS: CalendarEventItem[] = [
  {
    id: 'demo-1',
    title: 'Product Strategy & Design Sprint',
    startTime: new Date(Date.now() + 2.5 * 3600000).toISOString(),
    endTime: new Date(Date.now() + 3.5 * 3600000).toISOString(),
    location: 'Corporate HQ - Innovation Lab (Office)',
    suggestedDepartureTime: '08:15',
    rainRiskPercent: 70,
    estimatedTravelMinutes: 32,
    trafficDelayMinutes: 8,
    targetLocationType: 'office',
    applied: false
  },
  {
    id: 'demo-2',
    title: 'Client Roadmap Review & Lunch',
    startTime: new Date(Date.now() + 5 * 3600000).toISOString(),
    endTime: new Date(Date.now() + 6.5 * 3600000).toISOString(),
    location: 'Financial Center Suite 400',
    suggestedDepartureTime: '11:45',
    rainRiskPercent: 45,
    estimatedTravelMinutes: 24,
    trafficDelayMinutes: 4,
    targetLocationType: 'work',
    applied: false
  },
  {
    id: 'demo-3',
    title: 'Commute Home & Evening Routine',
    startTime: new Date(Date.now() + 9 * 3600000).toISOString(),
    endTime: new Date(Date.now() + 10 * 3600000).toISOString(),
    location: 'Home',
    suggestedDepartureTime: '17:30',
    rainRiskPercent: 80,
    estimatedTravelMinutes: 35,
    trafficDelayMinutes: 12,
    targetLocationType: 'home',
    applied: false
  }
];

export async function fetchGoogleCalendarEvents(
  accessToken: string,
  locations: LocationTag[],
  rainProbability: number
): Promise<CalendarEventItem[]> {
  try {
    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + 48 * 3600000).toISOString();
    const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
      timeMin
    )}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true&orderBy=startTime&maxResults=15`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json'
      }
    });

    if (!res.ok) {
      throw new Error(`Google Calendar API response error: ${res.status}`);
    }

    const data = await res.json();
    const items = data.items || [];

    return items
      .filter((ev: any) => ev.start && (ev.start.dateTime || ev.start.date))
      .map((ev: any, idx: number) => {
        const startIso = ev.start.dateTime || `${ev.start.date}T09:00:00Z`;
        const endIso = ev.end?.dateTime || `${ev.end?.date}T10:00:00Z`;
        const startDate = new Date(startIso);
        
        // Estimate travel duration & buffer
        const travelMins = 25;
        const delayMins = rainProbability > 50 ? 9 : 4;
        const totalBufferMins = travelMins + delayMins + 10; // 10m arrival buffer
        
        const depTime = new Date(startDate.getTime() - totalBufferMins * 60000);
        const depTimeStr = `${String(depTime.getHours()).padStart(2, '0')}:${String(
          depTime.getMinutes()
        ).padStart(2, '0')}`;

        const locText = (ev.location || '').toLowerCase();
        let targetType: LocationTag['type'] = 'office';
        if (locText.includes('home')) targetType = 'home';
        else if (locText.includes('gym') || locText.includes('fitness')) targetType = 'gym';
        else if (locText.includes('work')) targetType = 'work';

        return {
          id: ev.id || `gcal-${idx}`,
          title: ev.summary || 'Scheduled Commitment',
          startTime: startIso,
          endTime: endIso,
          location: ev.location || 'Tagged Work / Office',
          suggestedDepartureTime: depTimeStr,
          rainRiskPercent: rainProbability,
          estimatedTravelMinutes: travelMins,
          trafficDelayMinutes: delayMins,
          targetLocationType: targetType,
          applied: false
        };
      });
  } catch (error) {
    console.error('Failed to fetch from Google Calendar API:', error);
    throw error;
  }
}

export function parseICSFile(icsContent: string, rainProbability: number): CalendarEventItem[] {
  const events: CalendarEventItem[] = [];
  const lines = icsContent.split(/\r\n|\n|\r/);
  let currentEvent: Partial<CalendarEventItem> = {};
  let inEvent = false;

  lines.forEach((line) => {
    if (line.startsWith('BEGIN:VEVENT')) {
      inEvent = true;
      currentEvent = {};
    } else if (line.startsWith('END:VEVENT')) {
      if (currentEvent.title && currentEvent.startTime) {
        const start = new Date(currentEvent.startTime);
        const dep = new Date(start.getTime() - 40 * 60000);
        events.push({
          id: `ics-${Math.random().toString(36).substring(2, 9)}`,
          title: currentEvent.title || 'Calendar Event',
          startTime: currentEvent.startTime,
          endTime: currentEvent.endTime || new Date(start.getTime() + 3600000).toISOString(),
          location: currentEvent.location || 'Office Location',
          suggestedDepartureTime: `${String(dep.getHours()).padStart(2, '0')}:${String(dep.getMinutes()).padStart(2, '0')}`,
          rainRiskPercent: rainProbability,
          estimatedTravelMinutes: 28,
          trafficDelayMinutes: 6,
          targetLocationType: 'office',
          applied: false
        });
      }
      inEvent = false;
    } else if (inEvent) {
      if (line.startsWith('SUMMARY:')) {
        currentEvent.title = line.substring(8);
      } else if (line.startsWith('LOCATION:')) {
        currentEvent.location = line.substring(9);
      } else if (line.startsWith('DTSTART:')) {
        // basic iCal ISO converter
        const rawDate = line.substring(8);
        if (rawDate.length >= 8) {
          const year = rawDate.substring(0, 4);
          const month = rawDate.substring(4, 6);
          const day = rawDate.substring(6, 8);
          const hour = rawDate.length > 10 ? rawDate.substring(9, 11) : '09';
          const min = rawDate.length > 12 ? rawDate.substring(11, 13) : '00';
          currentEvent.startTime = `${year}-${month}-${day}T${hour}:${min}:00Z`;
        }
      }
    }
  });

  return events.length > 0 ? events : DEMO_CALENDAR_EVENTS;
}
