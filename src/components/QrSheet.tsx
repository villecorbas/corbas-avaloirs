import { useMemo } from 'react';
import { t } from '../i18n';
import { qrSvg } from '../lib/invite';
import { Sheet } from './ui';

/** Grand QR code à montrer à une personne à côté de soi : son appareil photo ouvre directement l'application. */
export function QrSheet({ open, url, onClose }: { open: boolean; url: string; onClose: () => void }) {
  const svg = useMemo(() => qrSvg(url, 8), [url]);
  return (
    <Sheet open={open} onClose={onClose} title={t('qr.title')} elevated>
      <div className="stack center" style={{ alignItems: 'center', gap: 14 }}>
        <div className="qr qr-big" role="img" aria-label={t('qr.alt')} dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="subhead center" style={{ margin: 0 }}>{t('qr.text')}</p>
        <p className="footnote secondary center" style={{ margin: 0 }}>{t('qr.hint')}</p>
        <button className="btn" onClick={onClose}>
          {t('qr.done')}
        </button>
      </div>
    </Sheet>
  );
}
