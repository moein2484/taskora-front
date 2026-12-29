import { PageHeader, Panel } from "@/components/ui";
import { groups } from "@/mock/contract.js";
import samples from "@/mock/samples.json";

export const metadata = { title: "مستندات API" };

const BACKEND = {
  ready: ["آماده", "bg-done"],
  partial: ["نیازمند تکمیل", "bg-[#fbb315]"],
  todo: ["ساخته نشده", "bg-todo"],
  mock: ["فقط Mock", "bg-ink"],
};

const Code = ({ title, children }) => (
  <div>
    <h4 className="mb-1 text-xs text-muted">{title}</h4>
    <pre dir="ltr" className="max-h-96 overflow-auto rounded-lg bg-plane p-3 text-start text-xs leading-relaxed">{children}</pre>
  </div>
);

export default function ApiDocsPage() {
  return (
    <>
      <PageHeader
        title="مستندات API"
        description="قرارداد بین فرانت و بک‌اند. برچسب هر مسیر نشان می‌دهد در بک‌اند Express چه وضعی دارد. نمونه‌ها خروجی واقعی Mock API هستند."
      />
      <div className="grid gap-4">
        {groups.map((group) => (
          <Panel key={group.name} title={group.title}>
            <div className="divide-y divide-line">
              {group.routes.map((route) => {
                const sample = samples[`${route.method} ${route.path}`];
                const [label, color] = BACKEND[route.backend];
                return (
                  <details key={`${route.method} ${route.path}`} className="py-1">
                    <summary className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span dir="ltr" className="flex gap-3 font-mono text-[13px] sm:w-96"><b className="w-14">{route.method}</b><span className="break-all">/api{route.path}</span></span>
                      <span className="min-w-0 flex-1 text-muted">{route.summary}</span>
                      <span className="flex items-center gap-1.5 text-xs whitespace-nowrap"><span className={`size-2.5 rounded-full ${color}`} />{label}</span>
                    </summary>
                    <div className="grid gap-4 pt-2 pb-5 text-sm">
                      {route.note && <p>{route.note}</p>}
                      {route.query && (
                        <dl className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-1">
                          {route.query.map(([name, description]) => (
                            <div key={name} className="contents"><dt dir="ltr" className="text-end font-mono text-[13px]">{name}</dt><dd className="text-muted">{description}</dd></div>
                          ))}
                        </dl>
                      )}
                      <Code title="نمونه‌ی درخواست">{sample.example}{sample.body && `\n\n${JSON.stringify(sample.body, null, 2)}`}</Code>
                      <Code title={`پاسخ ${sample.status}`}>{JSON.stringify(sample.response, null, 2)}</Code>
                      <p className="text-muted">خطاها: {route.errors.map(([code, when]) => `${code} (${when})`).join("، ")}</p>
                    </div>
                  </details>
                );
              })}
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
