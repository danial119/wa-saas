import { google } from 'googleapis';
import { z } from 'zod';

// Validation schemas
const SheetsConfigSchema = z.object({
  spreadsheetId: z.string().min(1, 'Spreadsheet ID is required'),
  range: z.string().min(1, 'Range is required'),
  action: z.enum(['read', 'append', 'update', 'clear']),
  data: z.record(z.any()).optional(),
  values: z.array(z.array(z.any())).optional(),
  valueInputOption: z.enum(['RAW', 'USER_ENTERED']).default('USER_ENTERED'),
});

interface GoogleSheetsConfig {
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

export class GoogleSheetsService {
  private sheets: any;
  private auth: any;

  constructor(config?: GoogleSheetsConfig) {
    this.initializeAuth(config);
  }

  private initializeAuth(config?: GoogleSheetsConfig) {
    try {
      // Use service account credentials if provided
      if (config?.credentials) {
        this.auth = new google.auth.GoogleAuth({
          credentials: config.credentials,
          scopes: config.scopes || ['https://www.googleapis.com/auth/spreadsheets'],
        });
      } else {
        // Try to use environment variables
        const credentials = process.env.GOOGLE_SHEETS_CREDENTIALS;
        if (credentials) {
          this.auth = new google.auth.GoogleAuth({
            credentials: JSON.parse(credentials),
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
          });
        } else {
          console.warn('No Google Sheets credentials provided. Service will not work.');
          return;
        }
      }

      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
    } catch (error) {
      console.error('Failed to initialize Google Sheets auth:', error);
    }
  }

  async executeAction(params: z.infer<typeof SheetsConfigSchema>) {
    if (!this.sheets) {
      throw new Error('Google Sheets service not properly initialized');
    }

    const validatedParams = SheetsConfigSchema.parse(params);
    const { spreadsheetId, range, action, data, values, valueInputOption } = validatedParams;

    try {
      switch (action) {
        case 'read':
          return await this.readData(spreadsheetId, range);

        case 'append':
          if (data) {
            return await this.appendDataFromObject(spreadsheetId, range, data, valueInputOption);
          } else if (values) {
            return await this.appendValues(spreadsheetId, range, values, valueInputOption);
          } else {
            throw new Error('Either data object or values array is required for append action');
          }

        case 'update':
          if (data) {
            return await this.updateDataFromObject(spreadsheetId, range, data, valueInputOption);
          } else if (values) {
            return await this.updateValues(spreadsheetId, range, values, valueInputOption);
          } else {
            throw new Error('Either data object or values array is required for update action');
          }

        case 'clear':
          return await this.clearRange(spreadsheetId, range);

        default:
          throw new Error(`Unknown action: ${action}`);
      }
    } catch (error) {
      console.error('Google Sheets operation failed:', error);
      throw new Error(`Google Sheets ${action} operation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async readData(spreadsheetId: string, range: string) {
    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    return {
      values: response.data.values || [],
      rowCount: response.data.values?.length || 0,
      columnCount: response.data.values?.[0]?.length || 0,
      range: response.data.range,
    };
  }

  async appendValues(
    spreadsheetId: string, 
    range: string, 
    values: any[][], 
    valueInputOption: 'RAW' | 'USER_ENTERED' = 'USER_ENTERED'
  ) {
    const response = await this.sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption,
      resource: {
        values,
      },
    });

    return {
      spreadsheetId: response.data.spreadsheetId,
      tableRange: response.data.tableRange,
      updates: response.data.updates,
      rowsAffected: response.data.updates?.updatedRows || 0,
      columnsAffected: response.data.updates?.updatedColumns || 0,
    };
  }

  async appendDataFromObject(
    spreadsheetId: string, 
    range: string, 
    data: Record<string, any>, 
    valueInputOption: 'RAW' | 'USER_ENTERED' = 'USER_ENTERED'
  ) {
    // First, get the header row to map data fields to columns
    const headerRange = this.getHeaderRange(range);
    const headerResponse = await this.sheets.spreadsheets.values.get({
      spreadsheetId,
      range: headerRange,
    });

    const headers = headerResponse.data.values?.[0] || [];
    
    // Map data object to values array based on headers
    const values = [headers.map((header: string) => data[header] || '')];

    return await this.appendValues(spreadsheetId, range, values, valueInputOption);
  }

  async updateValues(
    spreadsheetId: string, 
    range: string, 
    values: any[][], 
    valueInputOption: 'RAW' | 'USER_ENTERED' = 'USER_ENTERED'
  ) {
    const response = await this.sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption,
      resource: {
        values,
      },
    });

    return {
      spreadsheetId: response.data.spreadsheetId,
      updatedRange: response.data.updatedRange,
      updatedRows: response.data.updatedRows,
      updatedColumns: response.data.updatedColumns,
      updatedCells: response.data.updatedCells,
    };
  }

  async updateDataFromObject(
    spreadsheetId: string, 
    range: string, 
    data: Record<string, any>, 
    valueInputOption: 'RAW' | 'USER_ENTERED' = 'USER_ENTERED'
  ) {
    // Get header row to map data fields to columns
    const headerRange = this.getHeaderRange(range);
    const headerResponse = await this.sheets.spreadsheets.values.get({
      spreadsheetId,
      range: headerRange,
    });

    const headers = headerResponse.data.values?.[0] || [];
    
    // Map data object to values array based on headers
    const values = [headers.map((header: string) => data[header] || '')];

    return await this.updateValues(spreadsheetId, range, values, valueInputOption);
  }

  async clearRange(spreadsheetId: string, range: string) {
    const response = await this.sheets.spreadsheets.values.clear({
      spreadsheetId,
      range,
    });

    return {
      spreadsheetId: response.data.spreadsheetId,
      clearedRange: response.data.clearedRange,
    };
  }

  async getSpreadsheetMetadata(spreadsheetId: string) {
    const response = await this.sheets.spreadsheets.get({
      spreadsheetId,
    });

    return {
      spreadsheetId: response.data.spreadsheetId,
      title: response.data.properties?.title,
      locale: response.data.properties?.locale,
      sheets: response.data.sheets?.map((sheet: any) => ({
        sheetId: sheet.properties?.sheetId,
        title: sheet.properties?.title,
        sheetType: sheet.properties?.sheetType,
        gridProperties: sheet.properties?.gridProperties,
      })),
    };
  }

  async createSpreadsheet(title: string, sheets?: Array<{ title: string }>) {
    const response = await this.sheets.spreadsheets.create({
      resource: {
        properties: {
          title,
        },
        sheets: sheets?.map(sheet => ({
          properties: {
            title: sheet.title,
          },
        })),
      },
    });

    return {
      spreadsheetId: response.data.spreadsheetId,
      spreadsheetUrl: response.data.spreadsheetUrl,
      title: response.data.properties?.title,
    };
  }

  async batchUpdate(spreadsheetId: string, requests: any[]) {
    const response = await this.sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      resource: {
        requests,
      },
    });

    return {
      spreadsheetId: response.data.spreadsheetId,
      replies: response.data.replies,
    };
  }

  // Helper methods
  private getHeaderRange(range: string): string {
    // Extract sheet name and convert range to header row only
    // Example: "Sheet1!A2:Z" -> "Sheet1!A1:Z1"
    const parts = range.split('!');
    if (parts.length === 2) {
      const sheetName = parts[0];
      const rangeRef = parts[1];
      
      // Simple header range extraction - just get first row
      if (rangeRef.includes(':')) {
        const [start, end] = rangeRef.split(':');
        const startCol = start.replace(/\d+/, '');
        const endCol = end.replace(/\d+/, '');
        return `${sheetName}!${startCol}1:${endCol}1`;
      } else {
        // Single cell reference
        const col = rangeRef.replace(/\d+/, '');
        return `${sheetName}!${col}1`;
      }
    }
    
    // Fallback - assume A1:Z1
    return 'A1:Z1';
  }

  // Utility method for formatting data
  static formatRowData(data: Record<string, any>, headers: string[]): any[] {
    return headers.map(header => {
      const value = data[header];
      
      // Handle different data types
      if (value === null || value === undefined) {
        return '';
      }
      
      if (typeof value === 'object') {
        return JSON.stringify(value);
      }
      
      if (typeof value === 'boolean') {
        return value ? 'TRUE' : 'FALSE';
      }
      
      if (typeof value === 'number') {
        return value;
      }
      
      return String(value);
    });
  }

  // Utility method for parsing sheet data
  static parseSheetData(values: any[][], hasHeaders: boolean = true): Record<string, any>[] {
    if (!values || values.length === 0) {
      return [];
    }

    if (!hasHeaders) {
      return values.map((row, index) => ({
        rowIndex: index,
        values: row,
      }));
    }

    const headers = values[0];
    const dataRows = values.slice(1);

    return dataRows.map((row, index) => {
      const rowData: Record<string, any> = { rowIndex: index + 1 };
      
      headers.forEach((header: string, colIndex: number) => {
        rowData[header] = row[colIndex] || '';
      });
      
      return rowData;
    });
  }
}

// Export helper functions
export const createGoogleSheetsService = (config?: GoogleSheetsConfig) => {
  return new GoogleSheetsService(config);
};

export const validateSheetsConfig = (config: any) => {
  return SheetsConfigSchema.parse(config);
};

// Example usage and types
export interface SheetsOperationResult {
  success: boolean;
  data?: any;
  error?: string;
  rowsAffected?: number;
  columnsAffected?: number;
}

export interface SheetsDataMapping {
  [fieldName: string]: string; // fieldName -> columnHeader mapping
}

// Common sheet operations
export class SheetsOperations {
  constructor(private service: GoogleSheetsService) {}

  async logWhatsAppMessage(
    spreadsheetId: string,
    message: {
      from: string;
      text: string;
      timestamp: string;
      type?: string;
    }
  ): Promise<SheetsOperationResult> {
    try {
      const data = {
        Timestamp: message.timestamp,
        From: message.from,
        Message: message.text,
        Type: message.type || 'text',
        Date: new Date().toISOString().split('T')[0],
        Time: new Date().toLocaleTimeString(),
      };

      const result = await this.service.appendDataFromObject(
        spreadsheetId,
        'Messages!A:F',
        data
      );

      return {
        success: true,
        data: result,
        rowsAffected: result.rowsAffected,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async saveContactInfo(
    spreadsheetId: string,
    contact: {
      name: string;
      phone: string;
      email?: string;
      source?: string;
    }
  ): Promise<SheetsOperationResult> {
    try {
      const data = {
        Name: contact.name,
        Phone: contact.phone,
        Email: contact.email || '',
        Source: contact.source || 'WhatsApp',
        'Date Added': new Date().toISOString().split('T')[0],
        Status: 'Active',
      };

      const result = await this.service.appendDataFromObject(
        spreadsheetId,
        'Contacts!A:F',
        data
      );

      return {
        success: true,
        data: result,
        rowsAffected: result.rowsAffected,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
