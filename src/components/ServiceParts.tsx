import { processSteps, type Service } from "@/content/services";
import { type } from "@/components/SiteChrome";

// Pieces shared by the services pages

export function Steps() {
  return (
    <ol className="space-y-6">
      {processSteps.map((step) => (
        <li key={step.title}>
          <h3 className={type.item}>{step.title}</h3>
          <p className="mt-1">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function ServiceList({ items }: { items: Service[] }) {
  return (
    <ul className="divide-y divide-white/30">
      {items.map((s) => (
        <li key={s.slug}>
          <a href={`/services/${s.slug}/`} className="group block py-4">
            <h3 className={type.item}>{s.problem}</h3>
            <p className="mt-1">
              <span className="font-medium text-white underline decoration-white/40 underline-offset-4 group-hover:decoration-white">{s.name}</span>
              <span className="block">{s.summary}</span>
            </p>
          </a>
        </li>
      ))}
    </ul>
  );
}
