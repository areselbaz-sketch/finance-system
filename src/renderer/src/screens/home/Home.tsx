import { Card, Loading } from "../../ui/basics";
import { useData } from "../../ui/useData";
import { Attention } from "./Attention";
import { Health } from "./Health";
import { Tiles } from "./Tiles";

export function Home() {
  const { data } = useData(async () => ({ att: await window.fin.attention(), backup: await window.fin.backup.status(), sync: await window.fin.sync.status() }));
  if (!data) return <Loading />;
  return (
    <div className="home-grid">
      <Card title="צריך אותך עכשיו" icon="bell">
        <Attention rows={data.att} />
        <Health backup={data.backup} sync={data.sync} />
      </Card>
      <Card title="תמונת מצב" icon="chart">
        <Tiles />
      </Card>
    </div>
  );
}
