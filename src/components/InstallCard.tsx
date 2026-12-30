import { useInstall } from '../hooks/useInstall';
import { useStored } from '../hooks/useStored';

/** Phone ki home screen par app lagane ka card. Aik dafa band karo to dobara nahi aata. */
export function InstallCard() {
  const { mode, install } = useInstall();
  const [hidden, setHidden] = useStored('oye-install-hidden', false);
  if (!mode || hidden) return null;
  return (
    <aside className="install">
      <img src="./icon-192.png" alt="" width={52} height={52} />
      <p>
        <b>Oye! Cafe phone mein rakho</b>
        {mode === 'ios'
          ? 'Safari mein Share dabao, phir "Add to Home Screen".'
          : 'App ki tarah khulegi, aik tap mein order.'}
      </p>
      {mode === 'button' && (
        <button className="btn" onClick={install}>
          Install
        </button>
      )}
      <button className="link" aria-label="Band karo" onClick={() => setHidden(true)}>
        ×
      </button>
    </aside>
  );
}
