export type SafetyContext = "rail" | "other-public-place";
export type SafetyUrgency = "immediate" | "non-emergency";
export type SafetyChannel = "call" | "text";

export interface SafetyAction {
  readonly label: string;
  readonly channel: SafetyChannel;
  readonly number: string;
  /** The app must open the user's dialer or message composer; never send itself. */
  readonly requiresUserConfirmation: true;
}

export interface SafetyPlan {
  readonly urgency: SafetyUrgency;
  readonly title: string;
  readonly guidance: string;
  readonly actions: ReadonlyArray<SafetyAction>;
  readonly aiCanAssistWithReportDraft: boolean;
  readonly offlineFallback: string;
}

const confirmedAction = (
  label: string,
  channel: SafetyChannel,
  number: string,
): SafetyAction => ({label, channel, number, requiresUserConfirmation: true});

/**
 * UK-first, deterministic safety routing. The result contains contact intents,
 * not commands to place calls or send messages.
 */
export function getSafetyPlan(context: SafetyContext, urgency: SafetyUrgency): SafetyPlan {
  if (context !== "rail" && context !== "other-public-place") {
    throw new Error("Safety context must be rail or another public place.");
  }
  if (urgency !== "immediate" && urgency !== "non-emergency") {
    throw new Error("Safety urgency must be immediate or non-emergency.");
  }

  if (urgency === "immediate") {
    return {
      urgency,
      title: "Call 999 now",
      guidance: "Use 999 if a crime is happening, someone is nearby and may cause harm, or anyone is injured, threatened or in danger. Do not wait for the AI or send a text.",
      actions: [confirmedAction("Open phone for 999", "call", "999")],
      aiCanAssistWithReportDraft: false,
      offlineFallback: context === "rail"
        ? "If you cannot get a phone signal, use the train emergency handle or a station help point, or tell railway staff or a police officer."
        : "If you cannot make a call, seek help from nearby staff or another trusted person. Do not rely on this app to contact emergency services.",
    };
  }

  if (context === "rail") {
    return {
      urgency,
      title: "Contact British Transport Police",
      guidance: "For a non-emergency rail or station issue, text 61016 or call 0800 40 50 40. Include what happened, where and when. Text charges may apply; 61016 cannot receive photos or video. If anyone is in immediate danger, call 999 instead.",
      actions: [
        confirmedAction("Open text to 61016", "text", "61016"),
        confirmedAction("Open phone for BTP", "call", "0800 40 50 40"),
      ],
      aiCanAssistWithReportDraft: true,
      offlineFallback: "Wait for a signal before texting 61016. If the situation becomes urgent, use 999 or a train emergency handle/station help point, or tell railway staff.",
    };
  }

  return {
    urgency,
    title: "Contact local police",
    guidance: "For a non-emergency issue in the UK outside the rail network, call 101. If anyone is in immediate danger or a crime is happening, call 999.",
    actions: [confirmedAction("Open phone for local police", "call", "101")],
    aiCanAssistWithReportDraft: true,
    offlineFallback: "If you cannot connect, seek help from nearby staff or a trusted person. Call 999 if the situation becomes an emergency.",
  };
}

export interface RailReportDetails {
  readonly incident: string;
  readonly location: string;
  readonly time: string;
  readonly journey?: string;
}

function cleanField(label: string, value: string, required = true): string | undefined {
  if (typeof value !== "string") {
    if (required) throw new Error(`${label} must be provided as text.`);
    return undefined;
  }
  const cleaned = value.replace(/[\r\n\t]+/g, " ").trim();
  if (!cleaned) {
    if (required) throw new Error(`${label} is required.`);
    return undefined;
  }
  return cleaned.slice(0, 180);
}

/** Build an editable text draft. Sending remains an explicit user action. */
export function createRailReportDraft(details: RailReportDetails): string {
  if (!details || typeof details !== "object") {
    throw new Error("Incident details are required.");
  }
  const incident = cleanField("Incident", details.incident);
  const location = cleanField("Location", details.location);
  const time = cleanField("Time", details.time);
  const journey = cleanField("Journey", details.journey ?? "", false);
  return [
    `Incident: ${incident}`,
    `Location: ${location}`,
    `Time: ${time}`,
    journey ? `Journey: ${journey}` : undefined,
  ].filter(Boolean).join("\n");
}
