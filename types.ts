
export interface FileRecord {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
  uploadDate: number;
  blob: Blob;
  hash: string;
  securityStatus: SecurityStatus;
  aiAnalysis?: string;
}

export enum SecurityStatus {
  SAFE = 'SAFE',
  WARNING = 'WARNING',
  MALICIOUS = 'MALICIOUS',
  SCANNING = 'SCANNING'
}

export interface SecurityReport {
  isBlocked: boolean;
  reason?: string;
  severity: 'low' | 'medium' | 'high';
}
