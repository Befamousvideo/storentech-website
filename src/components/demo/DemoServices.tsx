import { DEMO_SERVICES_HEADING } from "@/lib/demo/copy";
import { demoServiceItems } from "@/lib/demo/blocks";
import type { DemoProspect } from "@/lib/demo/prospects";

export function DemoServices({ prospect }: { prospect: DemoProspect }) {
  const items = demoServiceItems(prospect);
  return (
    <section className="postcard-demo-services" aria-labelledby="demo-services-heading">
      <h2 id="demo-services-heading">{DEMO_SERVICES_HEADING}</h2>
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
