import { demoServiceItems } from "@/lib/demo/blocks";
import {
  DEMO_SERVICES_INTRO,
  demoServicesHeading,
} from "@/lib/demo/copy";
import type { DemoProspect } from "@/lib/demo/prospects";

export function DemoServices({ prospect }: { prospect: DemoProspect }) {
  const items = demoServiceItems(prospect);
  return (
    <section className="postcard-demo-services" aria-labelledby="demo-services-heading">
      <h2 id="demo-services-heading">{demoServicesHeading(prospect)}</h2>
      <p className="postcard-demo-services-intro">{DEMO_SERVICES_INTRO}</p>
      <ol>
        {items.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
