
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, RefreshCw, Download, FileText, Clock, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface LogEntry {
  id: string;
  timestamp: string;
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

export default function Logs() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: logs = [], isLoading, refetch } = useQuery<LogEntry[]>({
    queryKey: ["/api/logs"],
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });

  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/logs", {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to clear logs");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
      toast({
        title: "Success!",
        description: "All logs have been cleared.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const exportLogs = () => {
    const logsData = JSON.stringify(logs, null, 2);
    const blob = new Blob([logsData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nano-banana-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusBadgeVariant = (status: number) => {
    if (status >= 200 && status < 300) return "default";
    if (status >= 400 && status < 500) return "destructive";
    if (status >= 500) return "destructive";
    return "secondary";
  };

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case 'generate': return "default";
      case 'upload': return "secondary";
      case 'error': return "destructive";
      case 'system': return "outline";
      default: return "secondary";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-bg text-white py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">System Logs</h1>
          <p className="text-lg opacity-90">Monitor API interactions and system activity</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Controls */}
        <div className="flex flex-wrap gap-4 mb-6">
          <Link href="/">
            <Button variant="outline">
              ← Back to Home
            </Button>
          </Link>
          <Button onClick={() => refetch()} disabled={isLoading}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={exportLogs} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Logs
          </Button>
          <Button 
            onClick={() => clearLogsMutation.mutate()} 
            variant="destructive"
            disabled={clearLogsMutation.isPending}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All Logs
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Logs</p>
                  <p className="text-2xl font-bold">{logs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Generations</p>
                  <p className="text-2xl font-bold">{logs.filter(log => log.type === 'generate').length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Avg Duration</p>
                  <p className="text-2xl font-bold">
                    {logs.filter(log => log.duration).length > 0 
                      ? Math.round(logs.filter(log => log.duration).reduce((acc, log) => acc + (log.duration || 0), 0) / logs.filter(log => log.duration).length / 1000)
                      : 0}s
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-red-500 rounded-full" />
                <div>
                  <p className="text-sm text-muted-foreground">Errors</p>
                  <p className="text-2xl font-bold">{logs.filter(log => log.status >= 400).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Logs List */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="spinner w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4 animate-spin"></div>
                <p className="text-muted-foreground">Loading logs...</p>
              </CardContent>
            </Card>
          ) : logs.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No logs yet</h3>
                <p className="text-muted-foreground">Generate some images to see logs appear here</p>
              </CardContent>
            </Card>
          ) : (
            logs.map((log) => (
              <Card key={log.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant={getTypeBadgeVariant(log.type)}>
                        {log.type.toUpperCase()}
                      </Badge>
                      <Badge variant={getStatusBadgeVariant(log.status)}>
                        {log.status}
                      </Badge>
                      <span className="text-sm font-mono">{log.method} {log.endpoint}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(log.timestamp).toLocaleString()}
                      {log.duration && ` • ${Math.round(log.duration / 1000)}s`}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Left Column - Request Details */}
                    <div>
                      <h4 className="font-semibold mb-2">Request Details</h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>API Used:</strong> {log.apiUsed}</div>
                        {log.prompt && (
                          <div>
                            <strong>Prompt:</strong>
                            <div className="bg-muted p-2 rounded mt-1 max-h-20 overflow-y-auto">
                              {log.prompt}
                            </div>
                          </div>
                        )}
                        {log.mode && <div><strong>Mode:</strong> {log.mode}</div>}
                        {log.fileDetails && (
                          <div>
                            <strong>File Uploaded:</strong>
                            <div className="bg-muted p-2 rounded mt-1">
                              <div>{log.fileDetails.originalName}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatBytes(log.fileDetails.size)} • {log.fileDetails.mimetype}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column - Response & Parameters */}
                    <div>
                      <h4 className="font-semibold mb-2">Response & Parameters</h4>
                      <div className="space-y-2 text-sm">
                        {log.parameters && (
                          <div>
                            <strong>Parameters:</strong>
                            <pre className="bg-muted p-2 rounded mt-1 text-xs max-h-32 overflow-y-auto">
                              {JSON.stringify(log.parameters, null, 2)}
                            </pre>
                          </div>
                        )}
                        {log.response && (
                          <div>
                            <strong>Response:</strong>
                            <pre className="bg-muted p-2 rounded mt-1 text-xs max-h-20 overflow-y-auto">
                              {JSON.stringify(log.response, null, 2)}
                            </pre>
                          </div>
                        )}
                        {log.error && (
                          <div>
                            <strong>Error:</strong>
                            <div className="bg-destructive/10 text-destructive p-2 rounded mt-1">
                              {log.error}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
