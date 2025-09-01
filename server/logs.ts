
import * as fs from 'fs';
import * as path from 'path';

export interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'generate' | 'upload' | 'error' | 'system';
  endpoint: string;
  method: string;
  prompt?: string;
  mode?: string;
  referenceImageFile?: string;
  apiUsed: string;
  parameters?: Record<string, any>;
  response?: Record<string, any>;
  duration?: number;
  status: number;
  error?: string;
  fileDetails?: {
    originalName: string;
    size: number;
    mimetype: string;
  };
}

class LogsStorage {
  private logs: Map<string, LogEntry> = new Map();
  private logFilePath = path.join(process.cwd(), 'logs.json');

  constructor() {
    this.loadLogs();
  }

  private loadLogs(): void {
    try {
      if (fs.existsSync(this.logFilePath)) {
        const logData = fs.readFileSync(this.logFilePath, 'utf8');
        const parsedLogs: LogEntry[] = JSON.parse(logData);
        parsedLogs.forEach(log => {
          // Convert timestamp back to Date object
          log.timestamp = new Date(log.timestamp);
          this.logs.set(log.id, log);
        });
        console.log(`Loaded ${parsedLogs.length} logs from persistent storage`);
      }
    } catch (error) {
      console.error('Error loading logs:', error);
      // If there's an error loading logs, start with empty logs
      this.logs.clear();
    }
  }

  private saveLogs(): void {
    try {
      const logArray = Array.from(this.logs.values());
      fs.writeFileSync(this.logFilePath, JSON.stringify(logArray, null, 2));
    } catch (error) {
      console.error('Error saving logs:', error);
    }
  }

  addLog(entry: Omit<LogEntry, 'id' | 'timestamp'>): LogEntry {
    const logEntry: LogEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    this.logs.set(logEntry.id, logEntry);
    this.saveLogs(); // Save logs after adding a new one
    return logEntry;
  }

  getAllLogs(): LogEntry[] {
    return Array.from(this.logs.values()).sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  clearLogs(): void {
    this.logs.clear();
    try {
      if (fs.existsSync(this.logFilePath)) {
        fs.unlinkSync(this.logFilePath); // Remove persistent log file
      }
    } catch (error) {
      console.error('Error clearing persistent logs:', error);
    }
  }
}

export const logsStorage = new LogsStorage();
