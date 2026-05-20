import { Wordmark } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/40 py-10">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            An AI franchise studio for cricket. Hackathon build — frontend complete, backend hooks ready.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {[
            ["Product", ["Builder", "Identity", "Jersey", "Mascot", "Anthem", "Squad"]],
            ["More", ["Strategy", "Demo Team", "How it Works", "Integrations", "FAQ"]],
          ].map(([h, items]) => (
            <div key={h as string}>
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{h as string}</div>
              <ul className="mt-2 space-y-1.5">
                {(items as string[]).map((i) => (
                  <li key={i}>
                    <a href={`#${i.toLowerCase().replace(/[^a-z]/g, "")}`} className="text-foreground/80 hover:text-foreground">{i}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="text-sm">
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Credits</div>
          <p className="mt-2 text-muted-foreground">
            Built for a hackathon demo. Names, players, and franchises in this app are entirely fictional.
            Not affiliated with the IPL or any cricket board.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-7xl border-t border-border px-4 pt-5 text-xs text-muted-foreground sm:px-6">
        © {new Date().getFullYear()} IPL/STUDIO — concept demo.
      </div>
    </footer>
  );
}
