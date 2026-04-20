import { useEffect } from 'react';

export type AuditReporter = (eventType: string, details?: string, countsAsInfraction?: boolean, preventDefault?: Event) => void;

interface Props {
  enabled: boolean;
  allowCopyPaste: boolean;
  report: AuditReporter;
}

export function useAuditMonitor({ enabled, allowCopyPaste, report }: Props) {
  useEffect(() => {
    if (!enabled) return;

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') report('visibilitychange', 'Documento oculto');
    };
    const onBlur = () => report('blur', 'Ventana sin foco');
    const onFocus = () => report('focus', 'Ventana con foco', false);
    const onFullscreen = () => {
      if (!document.fullscreenElement) report('fullscreenchange', 'Salida de pantalla completa');
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      report('beforeunload', 'Intento de salir del examen');
      e.preventDefault();
      e.returnValue = '';
    };
    const onCopy = (e: ClipboardEvent) => {
      if (!allowCopyPaste) {
        e.preventDefault();
      }
      report('copy', 'Intento de copiar', !allowCopyPaste);
    };
    const onPaste = (e: ClipboardEvent) => {
      if (!allowCopyPaste) {
        e.preventDefault();
      }
      report('paste', 'Intento de pegar', !allowCopyPaste);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const isBlocked =
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') ||
        (e.ctrlKey && e.key.toLowerCase() === 'u') ||
        (e.ctrlKey && ['c', 'v'].includes(e.key.toLowerCase()));

      if (isBlocked) {
        if (!allowCopyPaste || !['c', 'v'].includes(e.key.toLowerCase())) e.preventDefault();
        report('keydown', `Combinación sospechosa: ${e.key}`, !allowCopyPaste || !['c', 'v'].includes(e.key.toLowerCase()));
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('fullscreenchange', onFullscreen);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('copy', onCopy);
    document.addEventListener('paste', onPaste);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('fullscreenchange', onFullscreen);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled, allowCopyPaste, report]);
}
