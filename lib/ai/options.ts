/**
 * Structured choices the AI receptionist can show instead of asking the patient to type.
 * Shared by the server (builds them from the database) and the chat UI (renders them).
 */

export type OptionKind = "service" | "dentist" | "date" | "slot" | "confirm" | "contact" | "custom";

export interface ChatOption {
  /** Text shown on the button and in the patient's chat bubble once picked */
  label: string;
  /** Secondary line (price, specialty, dentist name…) */
  hint?: string;
  /** What is sent back to the assistant. Includes machine IDs so the model never has to guess them. */
  value: string;
}

export interface ChatOptionsPayload {
  kind: OptionKind;
  options: ChatOption[];
  /** Optional: allow several picks (custom lists only) */
  multiple?: boolean;
}
