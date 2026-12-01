export type AlertCategory = 'sos' | 'zone' | 'battery' | 'inactivity';

export interface AlertEvent {
  id: string;
  type: 'critical' | 'warning' | 'neutral';
  category?: AlertCategory;
  title: string;
  description: string;
  timestamp: string;
  status: 'Pendiente' | 'Atendida por Valeria' | 'Resuelta';
}
