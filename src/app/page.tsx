
"use client";

import { useState } from "react";

type Priority = "High" | "Medium" | "Low";

type Analysis = {
  confirmed: { requirement: string; evidence: string }[];
  unclear: { phrase: string; reason: string; question: string }[];
  missing: {
    item: string;
    why: string;
    question: string;
    priority: Priority;
  }[];
  draftBrief: string;
  deliverables: string[];
  clientQuestions: {
    question: string;
    priority: Priority;
    reason: string;
  }[];
};

const examples = [
  "Build a three-page website for a bakery. Include a homepage, menu and contact page. Make it modern and finish ASAP.",
  "Create an online store for handmade jewellery with product pages, a shopping cart and secure checkout. Launch in six weeks.",
  "I need a simple portfolio website for a photographer. Include my work, about section and contact details.",
];

function PriorityLabel({ value }: { value: Priority }) {
  const styles = {
    High: "bg-red-50 text-red-700",
    Medium: "bg-amber-50 text-amber-700",
    Low: "bg-slate-100 text-slate-600",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[value]}`}>
      {value}
    </span>
  );
}

export default function Home() {
  const [request, setRequest] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [brief, setBrief] = useState("");
  const [completed, setCompleted] = useState<string[]>([]);
  const [copied, setCopied] = useState("");

  async function analyseRequest() {
    if (request.trim().length < 15) {
      setError("Please enter a little more detail about your project.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);
    setCompleted([]);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }

      setAnalysis(data.analysis);
      setBrief(data.analysis.draftBrief);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      setError("Clipboard access failed. Please copy the text manually.");
    }
  }

  function toggleDeliverable(item: string) {
    setCompleted((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#202b24]">
      <header className="sticky top-0 z-20 border-b border-[#e8ece6] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e4935] text-lg font-bold text-white">
              B
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight">BriefReady</div>
              <div className="text-xs text-gray-500">Clear projects. Better outcomes.</div>
            </div>
          </a>

          <div className="hidden items-center gap-6 text-sm text-gray-600 sm:flex">
            <a href="#workspace" className="hover:text-[#1e4935]">Workspace</a>
            <a href="#how-it-works" className="hover:text-[#1e4935]">How it works</a>
            <span className="rounded-full bg-[#eaf2eb] px-3 py-1.5 font-medium text-[#286044]">
              AI-powered analysis
            </span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 sm:pt-24">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#dce8dd] bg-white px-3 py-1.5 text-xs font-semibold text-[#286044]">
            <span className="h-2 w-2 rounded-full bg-green-600" />
            Turn unclear requests into clear project plans
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Every great project
            <span className="block text-[#477c57]">starts with clarity.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
            Clients don&apos;t always know how to explain what they want.
            BriefReady helps freelancers and teams understand the request,
            find missing details and prepare a proper project brief before work begins.
          </p>

          <div className="mt-8 flex flex-wrap gap-3 text-sm text-gray-600">
            <span>✓ Evidence-backed requirements</span>
            <span>✓ Missing details identified</span>
            <span>✓ Ready-to-ask questions</span>
          </div>
        </div>
      </section>

      <section id="workspace" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-20 sm:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#e2e8df] bg-white shadow-sm">
          <div className="border-b border-[#edf0eb] px-6 py-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Project request analyser</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Paste the original message from your client.
                </p>
              </div>
              <span className="rounded-full bg-[#f0f5ef] px-3 py-1.5 text-xs font-medium text-[#376548]">
                Private analysis · No account required
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <label htmlFor="request" className="mb-3 block text-sm font-semibold">
              Client&apos;s project request
            </label>

            <textarea
              id="request"
              value={request}
              onChange={(event) => setRequest(event.target.value)}
              maxLength={12000}
              placeholder="Example: I need a website for my new bakery. It should have a homepage, menu and contact page. Make it modern and finish ASAP..."
              className="min-h-48 w-full resize-y rounded-xl border border-[#dfe5dc] bg-[#fcfdfb] p-4 text-sm leading-7 outline-none transition focus:border-[#4b805a] focus:ring-2 focus:ring-[#4b805a]/10"
            />

            <div className="mt-2 flex justify-between text-xs text-gray-400">
              <span>Keep the original client wording whenever possible.</span>
              <span>{request.length}/12000</span>
            </div>

            <div className="mt-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Try an example
              </p>
              <div className="flex flex-wrap gap-2">
                {examples.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setRequest(example)}
                    className="rounded-full border border-[#e1e7df] bg-white px-3 py-2 text-xs text-gray-600 transition hover:border-[#6b9874] hover:bg-[#f2f7f1]"
                  >
                    Example {index + 1}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                onClick={analyseRequest}
                disabled={loading || request.trim().length < 15}
                className="rounded-xl bg-[#214b35] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173a29] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Analysing your request..." : "Analyse project request →"}
              </button>
              <span className="text-xs text-gray-500">
                Usually takes a few seconds
              </span>
            </div>
          </div>
        </div>

        {loading && (
          <div className="mt-8 rounded-2xl border border-[#e2e8df] bg-white p-10 text-center">
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-[#e2e8df] border-t-[#286044]" />
            <p className="font-semibold">Understanding your project...</p>
            <p className="mt-2 text-sm text-gray-500">
              Identifying requirements, unclear wording and missing details.
            </p>
          </div>
        )}

        {analysis && !loading && (
          <div className="mt-10 space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#477c57]">
                  Analysis complete
                </p>
                <h2 className="mt-1 text-2xl font-bold">Your project breakdown</h2>
              </div>
              <button
                onClick={() => {
                  setAnalysis(null);
                  setBrief("");
                  setCompleted([]);
                  setError("");
                }}
                className="rounded-lg border border-[#dfe5dc] bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
              >
                New analysis
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#dfe9df] bg-white p-5">
                <p className="text-sm text-gray-500">Confirmed requirements</p>
                <p className="mt-2 text-3xl font-bold text-green-700">{analysis.confirmed.length}</p>
                <p className="mt-1 text-xs text-gray-500">Supported by original wording</p>
              </div>
              <div className="rounded-xl border border-[#eee5d4] bg-white p-5">
                <p className="text-sm text-gray-500">Unclear statements</p>
                <p className="mt-2 text-3xl font-bold text-amber-600">{analysis.unclear.length}</p>
                <p className="mt-1 text-xs text-gray-500">Need clarification</p>
              </div>
              <div className="rounded-xl border border-[#e5e5ec] bg-white p-5">
                <p className="text-sm text-gray-500">Missing decisions</p>
                <p className="mt-2 text-3xl font-bold text-slate-700">{analysis.missing.length}</p>
                <p className="mt-1 text-xs text-gray-500">Not specified by the client</p>
              </div>
            </div>

            <section className="rounded-2xl border border-[#e2e8df] bg-white p-6 sm:p-8">
              <div className="mb-6">
                <h3 className="text-lg font-bold">1. Confirmed requirements</h3>
                <p className="mt-1 text-sm text-gray-500">What the client explicitly requested.</p>
              </div>

              {analysis.confirmed.length === 0 ? (
                <p className="text-sm text-gray-500">No confirmed requirements were identified.</p>
              ) : (
                <div className="space-y-4">
                  {analysis.confirmed.map((item, index) => (
                    <div key={index} className="rounded-xl bg-[#f4f8f3] p-4">
                      <p className="font-semibold">{item.requirement}</p>
                      <p className="mt-2 text-xs text-gray-500">Evidence from original request</p>
                      <blockquote className="mt-1 border-l-2 border-[#65916c] pl-3 text-sm italic text-gray-600">
                        &quot;{item.evidence}&quot;
                      </blockquote>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#e2e8df] bg-white p-6 sm:p-8">
              <div className="mb-6">
                <h3 className="text-lg font-bold">2. Unclear requirements</h3>
                <p className="mt-1 text-sm text-gray-500">Statements that could mean different things.</p>
              </div>

              {analysis.unclear.length === 0 ? (
                <p className="text-sm text-gray-500">No unclear statements identified.</p>
              ) : (
                <div className="space-y-4">
                  {analysis.unclear.map((item, index) => (
                    <div key={index} className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                      <p className="font-semibold text-amber-800">&quot;{item.phrase}&quot;</p>
                      <p className="mt-2 text-sm text-gray-600">{item.reason}</p>
                      <p className="mt-3 text-sm font-medium">Ask the client:</p>
                      <p className="mt-1 text-sm text-gray-700">{item.question}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#e2e8df] bg-white p-6 sm:p-8">
              <div className="mb-6">
                <h3 className="text-lg font-bold">3. Missing information</h3>
                <p className="mt-1 text-sm text-gray-500">Important decisions not yet provided.</p>
              </div>

              {analysis.missing.length === 0 ? (
                <p className="text-sm text-gray-500">No additional missing decisions identified.</p>
              ) : (
                <div className="space-y-4">
                  {analysis.missing.map((item, index) => (
                    <div key={index} className="rounded-xl border border-[#edf0eb] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold">{item.item}</p>
                        <PriorityLabel value={item.priority} />
                      </div>
                      <p className="mt-2 text-sm text-gray-600">{item.why}</p>
                      <p className="mt-3 text-sm font-medium">Question:</p>
                      <p className="mt-1 text-sm text-gray-700">{item.question}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#dfe8dc] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">4. Your editable project brief</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Review and edit this before sharing it with anyone.
                  </p>
                </div>
                <button
                  onClick={() => copyText(brief, "brief")}
                  className="rounded-lg bg-[#214b35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#173a29]"
                >
                  {copied === "brief" ? "Copied!" : "Copy brief"}
                </button>
              </div>

              <textarea
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                rows={14}
                className="mt-5 w-full rounded-xl border border-[#dfe5dc] bg-[#fcfdfb] p-4 text-sm leading-7 outline-none focus:border-[#4b805a]"
              />
              <p className="mt-2 text-xs text-gray-400">
                Unknown information should remain marked &quot;To be confirmed&quot;.
              </p>
            </section>

            <section className="rounded-2xl border border-[#e2e8df] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">5. Deliverables checklist</h3>
                  <p className="mt-1 text-sm text-gray-500">Track the items identified in the analysis.</p>
                </div>
                <span className="rounded-full bg-[#f0f5ef] px-3 py-1.5 text-xs font-semibold text-[#376548]">
                  {completed.length}/{analysis.deliverables.length} completed
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {analysis.deliverables.map((item, index) => (
                  <label key={index} className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#edf0eb] p-4 hover:bg-[#f8faf7]">
                    <input
                      type="checkbox"
                      checked={completed.includes(item)}
                      onChange={() => toggleDeliverable(item)}
                      className="h-4 w-4 accent-[#286044]"
                    />
                    <span className={`text-sm ${completed.includes(item) ? "text-gray-400 line-through" : "text-gray-700"}`}>
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[#e2e8df] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">6. Questions for the client</h3>
                  <p className="mt-1 text-sm text-gray-500">Prioritised questions to resolve before development.</p>
                </div>
                <button
                  onClick={() =>
                    copyText(
                      analysis.clientQuestions
                        .map((item, index) => `${index + 1}. [${item.priority}] ${item.question}\n${item.reason}`)
                        .join("\n\n"),
                      "questions"
                    )
                  }
                  className="rounded-lg border border-[#dfe5dc] px-4 py-2.5 text-sm font-semibold hover:bg-gray-50"
                >
                  {copied === "questions" ? "Copied!" : "Copy questions"}
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {analysis.clientQuestions.map((item, index) => (
                  <div key={index} className="flex gap-4 rounded-xl bg-[#f8faf7] p-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e5eee4] text-sm font-bold text-[#376548]">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <PriorityLabel value={item.priority} />
                      </div>
                      <p className="text-sm font-semibold">{item.question}</p>
                      <p className="mt-1 text-sm text-gray-500">{item.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <p className="text-center text-xs leading-6 text-gray-400">
              AI-generated analysis can contain mistakes. Review all requirements and
              client questions before treating them as agreed project decisions.
            </p>
          </div>
        )}
      </section>

      <section id="how-it-works" className="border-t border-[#e6ebe3] bg-white py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#477c57]">
              Simple workflow
            </p>
            <h2 className="mt-3 text-3xl font-bold">From confusion to clarity.</h2>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              ["01", "Paste the request", "Start with the message your client actually sent."],
              ["02", "Review the analysis", "See what's confirmed, unclear and still missing."],
              ["03", "Prepare your brief", "Edit your project brief and take the right questions back to your client."],
            ].map(([number, title, description]) => (
              <div key={number} className="rounded-xl border border-[#e8ece6] bg-[#fbfcfa] p-6">
                <p className="text-sm font-bold text-[#6b9874]">{number}</p>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-gray-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e8ece6] bg-[#f7f8f5] py-7">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 text-xs text-gray-500 sm:px-8">
          <span>© 2026 BriefReady. Built to make project expectations clearer.</span>
          <span>Clear communication. Better projects.</span>
        </div>
      </footer>
    </main>
  );
}

