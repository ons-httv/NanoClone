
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

  addLog(entry: Omit<LogEntry, 'id' | 'timestamp'>): LogEntry {
    const logEntry: LogEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    this.logs.set(logEntry.id, logEntry);
    return logEntry;
  }

  getAllLogs(): LogEntry[] {
    return Array.from(this.logs.values()).sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  clearLogs(): void {
    this.logs.clear();
  }
}

export const logsStorage = new LogsStorage();
