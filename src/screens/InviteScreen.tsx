import { useMemo, useState } from 'react';
import { getConfig } from '../lib/config';
import { t } from '../i18n';
import { Icon } from '../components/Icon';
import { toast } from '../components/ui';
import { QrSheet } from '../components/QrSheet';
import { registerInvite } from '../components/inviteReward';
import { INVITE_DAILY_CAP, INVITE_POINTS, INVITE_TOTAL_CAP, invitesToday } from '../lib/inviteLog';
import { channelLink, inviteUrl, qrSvg, type Channel } from '../lib/invite';
import { useAuth, useProgress } from '../lib/store';
import { useCommune } from './ProfileScreen';

const CHANNELS: { id: Channel; color: string; icon: 'whatsapp' | 'message' | 'mail' }[] = [
  { id: 'whatsapp', color: '#25d366', icon: 'whatsapp' },
  { id: 'sms', color: '#34c759', icon: 'message' },
  { id: 'email', color: '#0a84ff', icon: 'mail' },
];

/** Page « Inviter mes proches » : WhatsApp, SMS, e-mail, partage natif, lien et QR code. */
export function InviteScreen({ onClose }: { onClose: () => void }) {
  const { osm } = useAuth();
  const commune = useCommune();
  const pseudo = osm?.user?.name;
  const url = inviteUrl(pseudo);
  const place = commune?.name || getConfig().commune.name;
  const text = t('invite.message', { place: place ? t('invite.inPlace', { name: place }) : '', url });
  const subject = t('invite.subject');
  const svg = useMemo(() => qrSvg(url, 4), [url]);
  const progress = useProgress();
  const today = invitesToday();
  const [qrOpen, setQrOpen] = useState(false);

  const copy = () =>
    void navigator.clipboard?.writeText(text).then(() => {
      toast(t('share.copied'), 'check');
      registerInvite('copy');
    });
  const canShare = 'share' in navigator;

  return (
    <div className="wizard-modal" role="dialog" aria-modal="true" aria-label={t('invite.title')}>
      <button className="icon-btn wizard-close" onClick={onClose} aria-label={t('common.close')}>
        <Icon name="close" stroke={2.4} />
      </button>
      <div className="wizard">
        <span className="invite-hero" aria-hidden="true">
          <Icon name="share" size={34} stroke={2.1} />
        </span>
        <h1 className="title1 center">{t('invite.title')}</h1>
        <p className="subhead secondary center" style={{ margin: 0 }}>
          {t('invite.intro')}
        </p>

        <div className="card invite-reward">
          <div className="row">
            <span className="reward-icon" aria-hidden="true">
              <Icon name="star" size={22} fill />
            </span>
            <div style={{ flex: 1 }}>
              <div className="headline">{t('invite.rewardTitle', { points: INVITE_POINTS })}</div>
              <div className="footnote secondary">{t('invite.rewardText', { daily: INVITE_DAILY_CAP })}</div>
            </div>
          </div>
          <div className="reward-dots" aria-label={t('invite.todayLabel', { n: Math.min(today, INVITE_DAILY_CAP), max: INVITE_DAILY_CAP })}>
            {Array.from({ length: INVITE_DAILY_CAP }, (_, i) => (
              <span key={i} className={i < today ? 'on' : ''}>{i < today ? '✓' : INVITE_POINTS}</span>
            ))}
          </div>
          <div className="footnote secondary center">
            {t('invite.total', { count: progress.invites, points: progress.invitePoints, max: INVITE_TOTAL_CAP })}
          </div>
        </div>

        <h3 className="section-title">{t('invite.sendTitle')}</h3>
        <div className="invite-tiles">
          {CHANNELS.map((c) => (
            <a key={c.id} className="invite-tile" href={channelLink(c.id, text, subject)} target={c.id === 'whatsapp' ? '_blank' : undefined} rel="noopener" onClick={() => registerInvite(c.id)}>
              <span className="tile-icon" style={{ background: c.color }} aria-hidden="true">
                <Icon name={c.icon} size={28} stroke={1.8} />
              </span>
              <span className="tile-label">{t(`invite.${c.id}`)}</span>
            </a>
          ))}
          {canShare ? (
            <button
              className="invite-tile"
              onClick={() =>
                void navigator
                  .share({ title: getConfig().campaignName, text: text.replace(url, '').trim(), url })
                  .then(() => registerInvite('share'))
                  .catch(() => undefined)
              }
            >
              <span className="tile-icon" style={{ background: '#8e8e93' }} aria-hidden="true">
                <Icon name="share" size={26} />
              </span>
              <span className="tile-label">{t('invite.more')}</span>
            </button>
          ) : (
            <button className="invite-tile" onClick={copy}>
              <span className="tile-icon" style={{ background: '#8e8e93' }} aria-hidden="true">
                <Icon name="copy" size={26} />
              </span>
              <span className="tile-label">{t('invite.copyShort')}</span>
            </button>
          )}
        </div>

        <h3 className="section-title">{t('invite.inPersonTitle')}</h3>
        <button
          className="card qr-card"
          onClick={() => {
            setQrOpen(true);
            registerInvite('qr');
          }}
        >
          <span className="qr qr-mini" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
          <span className="qr-card-text">
            <span className="headline">{t('qr.show')}</span>
            <span className="footnote secondary">{t('qr.showHint')}</span>
          </span>
          <Icon name="chevron" size={16} className="chev" />
        </button>

        <h3 className="section-title">{t('invite.messageTitle')}</h3>
        <div className="card stack">
          <div className="footnote selectable" style={{ whiteSpace: 'pre-wrap' }}>
            {text}
          </div>
          <button className="btn gray" onClick={copy}>
            <Icon name="copy" size={18} /> {t('invite.copy')}
          </button>
        </div>
        {pseudo && <p className="section-footer center">{t('invite.signed', { name: pseudo })}</p>}
      </div>
      <QrSheet open={qrOpen} url={url} onClose={() => setQrOpen(false)} />
    </div>
  );
}
