import { CleaningTask } from '../types';

// Define the structure of the data we expect from the Google Sheet.
export interface RawDashboardData {
  ocupacionTotal: number;
  desayunosExtras: number;
  desayunosHuespedes: number;
  ventasSemanalesRestaurante: number;
  egresosTotales: number;
  ingresosTotales: number;
}

const DASHBOARD_SPREADSHEET_ID = '1WIfhv-NCZN3MXuwwVxruMHFMZUo2V4lsaCnvNvSgf9U';

// Helper to convert Snake_Case or "Title Case" to camelCase for JS/TS consistency
const toCamelCase = (s: string): string => {
  return s
    .toLowerCase()
    .replace(/[^a-zA-Z0-9_]+(.)/g, (m, chr) => chr.toUpperCase())
    .replace(/_([a-z])/g, (g) => g[1].toUpperCase());
};

// Generic function to fetch data from any public Google Sheet as CSV
export const getSheetData = async <T,>(spreadsheetId: string, sheetName: string): Promise<T[]> => {
    // Appending a timestamp to bypass caches
    const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}&t=${new Date().getTime()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch sheet data for "${sheetName}". Status: ${response.status} ${response.statusText}`);
        }

        const csvText = await response.text();
        const lines = csvText.split('\n').map(line => line.trim()).filter(Boolean); // Filter out empty lines
        if (lines.length < 2) {
            console.warn(`Sheet "${sheetName}" might be empty or has no data rows.`);
            return [];
        }

        const headerLine = lines[0];
        const dataLines = lines.slice(1);

        const headers = headerLine.split(',').map(h => toCamelCase(h.trim().replace(/"/g, '')));

        // This regex handles commas inside quoted strings
        const parseCsvLine = (line: string): string[] => {
            const result = [];
            let current = '';
            let inQuotes = false;
            for (const char of line) {
                if (char === '"') {
                    inQuotes = !inQuotes;
                } else if (char === ',' && !inQuotes) {
                    result.push(current);
                    current = '';
                } else {
                    current += char;
                }
            }
            result.push(current);
            return result.map(v => v.trim().replace(/^"|"$/g, ''));
        };

        const data = dataLines.map((line, rowIndex) => {
            const values = parseCsvLine(line);
            const entry = headers.reduce((obj, header, index) => {
                obj[header] = values[index] || '';
                return obj;
            }, {} as any);
            // Assign a unique ID based on row index for React keys
            entry.id = `${sheetName.toLowerCase()}-${rowIndex}`;
            return entry;
        });

        return data as T[];

    } catch (error) {
        console.error(`Error fetching or parsing Google Sheet data from sheet "${sheetName}":`, error);
        throw error;
    }
};


// Specific function for the Dashboard data (single row of data)
export const getDashboardData = async (): Promise<RawDashboardData> => {
    const data = await getSheetData<RawDashboardData>(DASHBOARD_SPREADSHEET_ID, 'Dashboard');
    if (data.length === 0) {
        throw new Error("Dashboard data sheet is empty or could not be read.");
    }
    // Convert numeric strings to numbers
    const numericData = Object.entries(data[0]).reduce((acc, [key, value]) => {
        // Only attempt to parse if it's a non-empty string that looks like a number
        if (typeof value === 'string' && value.trim() !== '' && !isNaN(Number(value))) {
            acc[key] = parseFloat(value);
        } else {
            acc[key] = value;
        }
        return acc;
    }, {} as any);

    return numericData;
};


// --- WRITE OPERATIONS ---

// TODO: Replace this with the actual URL from your deployed Google Apps Script.
const CRUD_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyE-GcVxGqGqTliA-8SpgjJt4p3vSOp-aFpC-gJkQ/exec'; // This is a placeholder URL

// Generic function to perform Create, Update, Delete operations
const performCrudAction = async (payload: object) => {
    if (!CRUD_SCRIPT_URL || CRUD_SCRIPT_URL.includes("placeholder")) {
        const errorMessage = "La URL del script de Google Sheets no está configurada. Por favor, despliega el script de `google-apps-script.gs` y pega la URL en `services/googleSheetsService.ts`.";
        console.error(errorMessage);
        // Simulate a network error for the UI
        return Promise.reject(new Error(errorMessage));
    }

    try {
        const response = await fetch(CRUD_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, // Avoid preflight
            body: JSON.stringify(payload),
            mode: 'cors',
        });

        if (!response.ok) {
            throw new Error(`Error de red: El servidor respondió con el estado ${response.status}`);
        }

        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message || 'Ocurrió un error en el script de Google Sheets.');
        }
        return result;
    } catch (error) {
        console.error('Error en la operación CRUD de Google Sheets:', error);
        const friendlyMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido al guardar los datos.';
        throw new Error(friendlyMessage);
    }
};

export const addRowToSheet = async (sheetName: string, data: object) => {
    return performCrudAction({ sheetName, action: 'create', data });
};

export const updateRowInSheet = async (sheetName: string, id: string, data: object) => {
    return performCrudAction({ sheetName, action: 'update', id, data });
};

export const deleteRowFromSheet = async (sheetName: string, id: string) => {
    return performCrudAction({ sheetName, action: 'delete', id });
};