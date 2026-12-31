import { BillSplit } from './components/BillSplit';
import { Budget } from './components/Budget';
import { Deals } from './components/Deals';
import { Faq } from './components/Faq';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InstallCard } from './components/InstallCard';
import { Menu } from './components/Menu';
import { Popups } from './components/Popups';
import { Scene } from './components/Scene';
import { Signature } from './components/Signature';
import { TabBar } from './components/TabBar';
import { TableBanner } from './components/TableBanner';
import { OrderProvider, useOrder } from './hooks/useOrder';
import { useTilt } from './hooks/useTilt';

function Page() {
  const { table, toast } = useOrder();
  useTilt();
  return (
    <div className={table ? 'at-table' : undefined}>
      <Header />
      {table ? <TableBanner table={table} /> : <Scene />}
      {!table && <InstallCard />}
      <main>
        <Deals />
        <Menu />
        <Signature />
        <BillSplit />
        {!table && <Faq />}
        {!table && <Budget />}
      </main>
      {!table && <Footer />}
      <TabBar />
      <Popups />
      <div className="toast" role="status" data-on={toast ? '' : undefined}>
        {toast}
      </div>
    </div>
  );
}

export function App() {
  return (
    <OrderProvider>
      <Page />
    </OrderProvider>
  );
}
