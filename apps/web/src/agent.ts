import { createAgent } from "@ui-sdk/react/agent";

/**
 * The page as an agent sees it.
 *
 * Reads are open: any agent may look at what the page shows. Writes to a
 * control marked `data-agent-confirm` wait for the person, because a written
 * order is a commitment and the desk signs it, not the agent.
 */
const agent = createAgent({
  allow: (step) => (step.confirm ? Promise.resolve(window.confirm(step.confirm)) : true),
});

declare global {
  interface Window {
    agent: typeof agent;
  }
}

// Exposed on the page in development only, so a console or a test harness can
// reach the same three tools a model would get from `agentTools`.
if (import.meta.env.DEV) {
  Object.assign(window, { agent });
}

export { agent };
