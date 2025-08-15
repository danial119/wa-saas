import { google } from 'googleapis';
import { z } from 'zod';

// Validation schemas
const CalendarEventSchema = z.object({
  summary: z.string().min(1, 'Event title is required'),
  description: z.string().optional(),
  start: z.object({
    dateTime: z.string().optional(),
    date: z.string().optional(),
    timeZone: z.string().optional(),
  }),
  end: z.object({
    dateTime: z.string().optional(),
    date: z.string().optional(),
    timeZone: z.string().optional(),
  }),
  location: z.string().optional(),
  attendees: z.array(z.object({
    email: z.string().email(),
    displayName: z.string().optional(),
    responseStatus: z.enum(['needsAction', 'declined', 'tentative', 'accepted']).optional(),
  })).optional(),
  reminders: z.object({
    useDefault: z.boolean().optional(),
    overrides: z.array(z.object({
      method: z.enum(['email', 'popup']),
      minutes: z.number().min(0),
    })).optional(),
  }).optional(),
  conferenceData: z.object({
    createRequest: z.object({
      requestId: z.string(),
      conferenceSolutionKey: z.object({
        type: z.enum(['hangoutsMeet', 'eventHangout']),
      }),
    }),
  }).optional(),
});

const CreateEventSchema = z.object({
  calendarId: z.string().default('primary'),
  event: CalendarEventSchema,
  conferenceDataVersion: z.number().optional(),
  sendNotifications: z.boolean().default(true),
  sendUpdates: z.enum(['all', 'externalOnly', 'none']).default('all'),
});

interface GoogleCalendarConfig {
  credentials?: {
    type: string;
    project_id: string;
    private_key_id: string;
    private_key: string;
    client_email: string;
    client_id: string;
    auth_uri: string;
    token_uri: string;
    auth_provider_x509_cert_url: string;
    client_x509_cert_url: string;
  };
  scopes?: string[];
}

export class GoogleCalendarService {
  private calendar: any;
  private auth: any;

  constructor(config?: GoogleCalendarConfig) {
    this.initializeAuth(config);
  }

  private initializeAuth(config?: GoogleCalendarConfig) {
    try {
      // Use service account credentials if provided
      if (config?.credentials) {
        this.auth = new google.auth.GoogleAuth({
          credentials: config.credentials,
          scopes: config.scopes || ['https://www.googleapis.com/auth/calendar'],
        });
      } else {
        // Try to use environment variables
        const credentials = process.env.GOOGLE_CALENDAR_CREDENTIALS;
        if (credentials) {
          this.auth = new google.auth.GoogleAuth({
            credentials: JSON.parse(credentials),
            scopes: ['https://www.googleapis.com/auth/calendar'],
          });
        } else {
          console.warn('No Google Calendar credentials provided. Service will not work.');
          return;
        }
      }

      this.calendar = google.calendar({ version: 'v3', auth: this.auth });
    } catch (error) {
      console.error('Failed to initialize Google Calendar auth:', error);
    }
  }

  async createEvent(params: z.infer<typeof CreateEventSchema>) {
    if (!this.calendar) {
      throw new Error('Google Calendar service not properly initialized');
    }

    const validatedParams = CreateEventSchema.parse(params);
    const { calendarId, event, conferenceDataVersion, sendNotifications, sendUpdates } = validatedParams;

    try {
      const response = await this.calendar.events.insert({
        calendarId,
        conferenceDataVersion,
        sendNotifications,
        sendUpdates,
        resource: event,
      });

      return {
        id: response.data.id,
        htmlLink: response.data.htmlLink,
        summary: response.data.summary,
        start: response.data.start,
        end: response.data.end,
        location: response.data.location,
        description: response.data.description,
        attendees: response.data.attendees,
        conferenceData: response.data.conferenceData,
        created: response.data.created,
        updated: response.data.updated,
        status: response.data.status,
      };
    } catch (error) {
      console.error('Failed to create calendar event:', error);
      throw new Error(`Failed to create calendar event: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateEvent(
    calendarId: string = 'primary',
    eventId: string,
    eventUpdates: Partial<z.infer<typeof CalendarEventSchema>>,
    sendUpdates: 'all' | 'externalOnly' | 'none' = 'all'
  ) {
    if (!this.calendar) {
      throw new Error('Google Calendar service not properly initialized');
    }

    try {
      const response = await this.calendar.events.patch({
        calendarId,
        eventId,
        sendUpdates,
        resource: eventUpdates,
      });

      return {
        id: response.data.id,
        htmlLink: response.data.htmlLink,
        summary: response.data.summary,
        start: response.data.start,
        end: response.data.end,
        updated: response.data.updated,
        status: response.data.status,
      };
    } catch (error) {
      console.error('Failed to update calendar event:', error);
      throw new Error(`Failed to update calendar event: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteEvent(
    calendarId: string = 'primary',
    eventId: string,
    sendUpdates: 'all' | 'externalOnly' | 'none' = 'all'
  ) {
    if (!this.calendar) {
      throw new Error('Google Calendar service not properly initialized');
    }

    try {
      await this.calendar.events.delete({
        calendarId,
        eventId,
        sendUpdates,
      });

      return { success: true, eventId };
    } catch (error) {
      console.error('Failed to delete calendar event:', error);
      throw new Error(`Failed to delete calendar event: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getEvent(calendarId: string = 'primary', eventId: string) {
    if (!this.calendar) {
      throw new Error('Google Calendar service not properly initialized');
    }

    try {
      const response = await this.calendar.events.get({
        calendarId,
        eventId,
      });

      return {
        id: response.data.id,
        htmlLink: response.data.htmlLink,
        summary: response.data.summary,
        description: response.data.description,
        start: response.data.start,
        end: response.data.end,
        location: response.data.location,
        attendees: response.data.attendees,
        conferenceData: response.data.conferenceData,
        created: response.data.created,
        updated: response.data.updated,
        status: response.data.status,
      };
    } catch (error) {
      console.error('Failed to get calendar event:', error);
      throw new Error(`Failed to get calendar event: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async listEvents(
    calendarId: string = 'primary',
    options?: {
      timeMin?: string;
      timeMax?: string;
      maxResults?: number;
      orderBy?: 'startTime' | 'updated';
      q?: string;
      showDeleted?: boolean;
      singleEvents?: boolean;
    }
  ) {
    if (!this.calendar) {
      throw new Error('Google Calendar service not properly initialized');
    }

    try {
      const response = await this.calendar.events.list({
        calendarId,
        timeMin: options?.timeMin,
        timeMax: options?.timeMax,
        maxResults: options?.maxResults || 250,
        orderBy: options?.orderBy,
        q: options?.q,
        showDeleted: options?.showDeleted || false,
        singleEvents: options?.singleEvents !== false,
      });

      return {
        items: response.data.items?.map((event: any) => ({
          id: event.id,
          htmlLink: event.htmlLink,
          summary: event.summary,
          description: event.description,
          start: event.start,
          end: event.end,
          location: event.location,
          attendees: event.attendees,
          status: event.status,
        })) || [],
        nextPageToken: response.data.nextPageToken,
        nextSyncToken: response.data.nextSyncToken,
      };
    } catch (error) {
      console.error('Failed to list calendar events:', error);
      throw new Error(`Failed to list calendar events: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getCalendarList() {
    if (!this.calendar) {
      throw new Error('Google Calendar service not properly initialized');
    }

    try {
      const response = await this.calendar.calendarList.list();

      return {
        items: response.data.items?.map((calendar: any) => ({
          id: calendar.id,
          summary: calendar.summary,
          description: calendar.description,
          location: calendar.location,
          timeZone: calendar.timeZone,
          accessRole: calendar.accessRole,
          primary: calendar.primary,
          backgroundColor: calendar.backgroundColor,
          foregroundColor: calendar.foregroundColor,
        })) || [],
      };
    } catch (error) {
      console.error('Failed to get calendar list:', error);
      throw new Error(`Failed to get calendar list: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async checkAvailability(
    calendarId: string = 'primary',
    timeMin: string,
    timeMax: string
  ) {
    if (!this.calendar) {
      throw new Error('Google Calendar service not properly initialized');
    }

    try {
      const response = await this.calendar.freebusy.query({
        resource: {
          timeMin,
          timeMax,
          items: [{ id: calendarId }],
        },
      });

      const calendar = response.data.calendars?.[calendarId];
      if (!calendar) {
        throw new Error('Calendar not found in freebusy response');
      }

      return {
        busy: calendar.busy || [],
        errors: calendar.errors || [],
      };
    } catch (error) {
      console.error('Failed to check calendar availability:', error);
      throw new Error(`Failed to check calendar availability: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper methods for common operations
  async createMeetingWithDefaults(
    title: string,
    startDateTime: string,
    durationMinutes: number = 60,
    attendeeEmails: string[] = [],
    description?: string,
    location?: string,
    calendarId: string = 'primary'
  ) {
    const startDate = new Date(startDateTime);
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

    const event = {
      summary: title,
      description,
      location,
      start: {
        dateTime: startDate.toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: endDate.toISOString(),
        timeZone: 'UTC',
      },
      attendees: attendeeEmails.map(email => ({ email })),
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email' as const, minutes: 24 * 60 }, // 24 hours before
          { method: 'popup' as const, minutes: 10 }, // 10 minutes before
        ],
      },
    };

    return await this.createEvent({
      calendarId,
      event,
      conferenceDataVersion: 1,
    });
  }

  async createRecurringEvent(
    title: string,
    startDateTime: string,
    durationMinutes: number = 60,
    recurrenceRule: string, // RRULE format
    calendarId: string = 'primary'
  ) {
    const startDate = new Date(startDateTime);
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

    const event = {
      summary: title,
      start: {
        dateTime: startDate.toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: endDate.toISOString(),
        timeZone: 'UTC',
      },
      recurrence: [recurrenceRule],
    };

    return await this.createEvent({
      calendarId,
      event,
    });
  }

  // Utility methods
  static formatDateTime(date: Date, timeZone: string = 'UTC'): string {
    return date.toISOString();
  }

  static createRRule(frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY', count?: number, until?: Date): string {
    let rrule = `FREQ=${frequency}`;
    
    if (count) {
      rrule += `;COUNT=${count}`;
    } else if (until) {
      rrule += `;UNTIL=${until.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`;
    }
    
    return `RRULE:${rrule}`;
  }

  static addDuration(startDate: Date, minutes: number): Date {
    return new Date(startDate.getTime() + minutes * 60000);
  }
}

// Export helper functions
export const createGoogleCalendarService = (config?: GoogleCalendarConfig) => {
  return new GoogleCalendarService(config);
};

// Common calendar operations
export class CalendarOperations {
  constructor(private service: GoogleCalendarService) {}

  async scheduleWhatsAppFollowUp(
    customerName: string,
    customerPhone: string,
    followUpDateTime: string,
    notes?: string,
    calendarId: string = 'primary'
  ) {
    try {
      const title = `WhatsApp Follow-up: ${customerName}`;
      const description = [
        `Customer: ${customerName}`,
        `Phone: ${customerPhone}`,
        notes ? `Notes: ${notes}` : '',
        '',
        'This is a follow-up reminder for WhatsApp customer interaction.',
      ].filter(Boolean).join('\n');

      const event = await this.service.createMeetingWithDefaults(
        title,
        followUpDateTime,
        30, // 30 minutes duration
        [], // No attendees for follow-up reminders
        description,
        undefined, // No location
        calendarId
      );

      return {
        success: true,
        eventId: event.id,
        eventLink: event.htmlLink,
        data: event,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async scheduleAppointment(
    customerName: string,
    customerEmail: string,
    appointmentDateTime: string,
    durationMinutes: number = 60,
    title?: string,
    description?: string,
    calendarId: string = 'primary'
  ) {
    try {
      const eventTitle = title || `Appointment with ${customerName}`;
      const eventDescription = [
        description || 'Appointment scheduled via WhatsApp',
        '',
        `Customer: ${customerName}`,
        `Email: ${customerEmail}`,
      ].join('\n');

      const event = await this.service.createMeetingWithDefaults(
        eventTitle,
        appointmentDateTime,
        durationMinutes,
        [customerEmail],
        eventDescription,
        undefined,
        calendarId
      );

      return {
        success: true,
        eventId: event.id,
        eventLink: event.htmlLink,
        data: event,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async findAvailableSlots(
    calendarId: string = 'primary',
    startDate: Date,
    endDate: Date,
    slotDurationMinutes: number = 60,
    workingHoursStart: number = 9, // 9 AM
    workingHoursEnd: number = 17, // 5 PM
    workingDays: number[] = [1, 2, 3, 4, 5] // Monday to Friday
  ) {
    try {
      // Get busy times
      const busyData = await this.service.checkAvailability(
        calendarId,
        startDate.toISOString(),
        endDate.toISOString()
      );

      const busySlots = busyData.busy.map(slot => ({
        start: new Date(slot.start!),
        end: new Date(slot.end!),
      }));

      // Generate available slots
      const availableSlots: Array<{ start: Date; end: Date }> = [];
      const current = new Date(startDate);

      while (current < endDate) {
        const dayOfWeek = current.getDay();
        
        // Skip if not a working day
        if (!workingDays.includes(dayOfWeek)) {
          current.setDate(current.getDate() + 1);
          current.setHours(workingHoursStart, 0, 0, 0);
          continue;
        }

        // Set to working hours
        if (current.getHours() < workingHoursStart) {
          current.setHours(workingHoursStart, 0, 0, 0);
        }

        const slotEnd = new Date(current.getTime() + slotDurationMinutes * 60000);

        // Check if slot is within working hours
        if (slotEnd.getHours() <= workingHoursEnd) {
          // Check if slot conflicts with busy times
          const isConflict = busySlots.some(busy => 
            (current >= busy.start && current < busy.end) ||
            (slotEnd > busy.start && slotEnd <= busy.end) ||
            (current <= busy.start && slotEnd >= busy.end)
          );

          if (!isConflict) {
            availableSlots.push({
              start: new Date(current),
              end: new Date(slotEnd),
            });
          }
        }

        // Move to next slot
        current.setTime(current.getTime() + slotDurationMinutes * 60000);

        // If past working hours, move to next day
        if (current.getHours() >= workingHoursEnd) {
          current.setDate(current.getDate() + 1);
          current.setHours(workingHoursStart, 0, 0, 0);
        }
      }

      return {
        success: true,
        availableSlots,
        totalSlots: availableSlots.length,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        availableSlots: [],
        totalSlots: 0,
      };
    }
  }
}

export interface CalendarOperationResult {
  success: boolean;
  eventId?: string;
  eventLink?: string;
  data?: any;
  error?: string;
}
