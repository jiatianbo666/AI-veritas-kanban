import { useWebSocketStatus } from '@/contexts/WebSocketContext';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useI18n } from '@/contexts/I18nContext';

/**
 * Tiny indicator showing WebSocket connection status.
 * Green dot + wifi icon  = connected (real-time updates active)
 * Yellow dot + spinner   = reconnecting (trying to restore connection)
 * Red dot + wifi-off     = disconnected (gave up or not started)
 *
 * Click to see a brief explanation of what it means.
 */
export function WebSocketIndicator() {
  const { connectionState, reconnectAttempt } = useWebSocketStatus();
  const { t } = useI18n();

  const isConnected = connectionState === 'connected';
  const isReconnecting = connectionState === 'reconnecting' || connectionState === 'connecting';

  // Dot color
  const dotClass = isConnected
    ? 'bg-green-500 shadow-[0_0_4px_rgba(34,197,94,0.5)]'
    : isReconnecting
      ? 'bg-yellow-500 shadow-[0_0_4px_rgba(234,179,8,0.5)] animate-pulse'
      : 'bg-red-500 shadow-[0_0_4px_rgba(239,68,68,0.4)]';

  // Icon
  const Icon = isConnected ? Wifi : isReconnecting ? RefreshCw : WifiOff;
  const iconColor = isConnected
    ? 'text-green-500'
    : isReconnecting
      ? 'text-yellow-500'
      : 'text-red-500';
  const iconClass = isReconnecting ? `${iconColor} animate-spin` : iconColor;

  // Label
  const label = isConnected
    ? t('websocket.connected')
    : isReconnecting
      ? t('websocket.reconnecting', { attempt: reconnectAttempt })
      : t('websocket.disconnected');

  // Popover heading
  const heading = isConnected
    ? t('websocket.activeHeading')
    : isReconnecting
      ? t('websocket.reconnectingHeading')
      : t('websocket.lostHeading');

  // Popover body
  const body = isConnected
    ? t('websocket.activeBody')
    : isReconnecting
      ? t('websocket.reconnectingBody', { attempt: reconnectAttempt })
      : t('websocket.disconnectedBody');

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1 text-xs text-muted-foreground cursor-pointer select-none rounded px-1.5 py-1 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          aria-label={label}
        >
          <span className={`inline-block h-2 w-2 rounded-full ${dotClass}`} />
          <Icon className={`h-3 w-3 ${iconClass}`} />
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="end" className="w-64 p-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Icon className={`h-4 w-4 ${iconColor} shrink-0`} />
            <span className="text-sm font-medium">{heading}</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{body}</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
