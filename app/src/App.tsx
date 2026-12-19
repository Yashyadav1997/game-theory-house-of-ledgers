import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import GreatHall from "./pages/GreatHall";
import BrokenPact from "./games/BrokenPact";
import LongSupply from "./games/LongSupply";
import SharedTides from "./games/SharedTides";
import AllianceAccord from "./games/AllianceAccord";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<GreatHall />} />
        <Route path="broken-pact" element={<BrokenPact />} />
        <Route path="long-supply" element={<LongSupply />} />
        <Route path="shared-tides" element={<SharedTides />} />
        <Route path="alliance-accord" element={<AllianceAccord />} />
      </Route>
    </Routes>
  );
}
