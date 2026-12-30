import { CAFE } from '../config';
import { tableMessage, whatsappLink } from '../lib/order';

export function TableBanner({ table }: { table: string }) {
  const ask = (icon: string, what: string) =>
    whatsappLink(tableMessage(table, icon, what), CAFE.whatsapp);
  return (
    <header className="tbl" id="top">
      <div>
        <h1>Table {table}</h1>
        <a className="btn" href={ask('🧾', 'Bill le aayen.')}>
          Bill mangwao
        </a>
        <a className="btn" href={ask('🙋', 'Zara table par aa jayen.')}>
          Kisi ko bulao
        </a>
        <p>Yahin baithe order karo, khana table par aa jayega.</p>
      </div>
    </header>
  );
}
