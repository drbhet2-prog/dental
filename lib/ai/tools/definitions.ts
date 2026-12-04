export interface OpenRouterTool {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export const AI_TOOLS: OpenRouterTool[] = [
  {
    type: "function",
    function: {
      name: "get_clinic_services",
      description: "Retrieve all active dental services offered by the clinic with their IDs, Arabic/English names, durations, and prices.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_dentists",
      description: "Retrieve all active dentists with their IDs, Arabic/English names, specialties, and appointment durations.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_available_slots",
      description: "Check real-time available appointment slots in the database for a specific service, optional dentist, and date (YYYY-MM-DD in Asia/Riyadh).",
      parameters: {
        type: "object",
        properties: {
          serviceId: { type: "string", description: "The ID of the dental service." },
          dentistId: { type: "string", description: "Optional dentist ID. Omit if patient has no preference." },
          date: { type: "string", description: "Date in YYYY-MM-DD format (Asia/Riyadh)." },
        },
        required: ["serviceId", "date"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "search_patient",
      description: "Search for an existing patient profile by their phone number.",
      parameters: {
        type: "object",
        properties: {
          phoneNumber: { type: "string", description: "Patient phone number (e.g. +966551234567 or 0551234567)." },
        },
        required: ["phoneNumber"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_patient",
      description: "Register a new patient in the clinic database.",
      parameters: {
        type: "object",
        properties: {
          fullName: { type: "string", description: "Patient full name." },
          phoneNumber: { type: "string", description: "Patient phone number." },
          email: { type: "string", description: "Optional email address." },
          preferredLang: { type: "string", enum: ["ar", "en"], description: "Preferred language." },
        },
        required: ["fullName", "phoneNumber"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "book_appointment",
      description: "Book a confirmed dental appointment. ONLY call this after the patient has explicitly confirmed the booking summary.",
      parameters: {
        type: "object",
        properties: {
          patientId: { type: "string" },
          dentistId: { type: "string" },
          serviceId: { type: "string" },
          dateTime: { type: "string", description: "Exact ISO 8601 UTC startTimeUtc returned by get_available_slots." },
        },
        required: ["patientId", "dentistId", "serviceId", "dateTime"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_patient_appointments",
      description: "Retrieve upcoming and recent appointments for a verified patient.",
      parameters: {
        type: "object",
        properties: {
          patientId: { type: "string" },
        },
        required: ["patientId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "reschedule_appointment",
      description: "Reschedule an existing appointment to a new available dateTime. ONLY call after explicit patient confirmation.",
      parameters: {
        type: "object",
        properties: {
          appointmentId: { type: "string" },
          newDateTime: { type: "string", description: "Exact ISO 8601 UTC startTimeUtc." },
        },
        required: ["appointmentId", "newDateTime"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "cancel_appointment",
      description: "Cancel an existing appointment. ONLY call after explicit patient confirmation.",
      parameters: {
        type: "object",
        properties: {
          appointmentId: { type: "string" },
          reason: { type: "string", description: "Optional cancellation reason." },
        },
        required: ["appointmentId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "present_options",
      description:
        "Show the patient tappable choices instead of asking them to type. Call this EVERY time you need the patient to choose a service, a dentist, a day, a time slot, to confirm/cancel, or to give their name and phone. The server builds real options from the database (correct IDs, prices and times). After calling it, end your turn and wait for the patient's pick. The patient's reply will contain the label plus machine IDs in parentheses — use those IDs directly.",
      parameters: {
        type: "object",
        properties: {
          kind: {
            type: "string",
            enum: ["service", "dentist", "date", "slot", "confirm", "contact", "custom"],
            description:
              "service = list services; dentist = list dentists + 'any'; date = upcoming working days; slot = open times (requires serviceId + date, optional dentistId); confirm = yes/no before booking/rescheduling/cancelling; contact = name + phone form; custom = your own short options.",
          },
          prompt: { type: "string", description: "Short question shown above the options, in the patient's language. Include the booking summary here for kind=confirm." },
          serviceId: { type: "string", description: "Required for kind=slot." },
          dentistId: { type: "string", description: "Optional for kind=slot or kind=date. Omit for any dentist." },
          date: { type: "string", description: "YYYY-MM-DD (Asia/Riyadh). Required for kind=slot." },
          options: {
            type: "array",
            description: "Only for kind=custom: up to 8 short options.",
            items: { type: "object", properties: { label: { type: "string" }, value: { type: "string" } }, required: ["label"] },
          },
        },
        required: ["kind"],
      },
    },
  },
];
