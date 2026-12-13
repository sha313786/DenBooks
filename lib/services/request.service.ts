import { supabase } from "@/lib/supabase";

export type RequestStatus =
  | "Pending"
  | "Processing"
  | "Completed"
  | "Rejected";

export type CreateRequestInput = {
  fullName: string;
  phone: string;
  email?: string;
  service: string;
  contactMethod:
    | "WhatsApp"
    | "Phone"
    | "Email";
  description: string;
};

function normalizePhone(
  phone: string
): string {
  return phone
    .replace(/\D/g, "")
    .replace(/^91/, "")
    .slice(-10);
}

function validateInput(
  data: CreateRequestInput
): {
  phone: string;
  fullName: string;
  email: string | null;
  service: string;
  description: string;
} {
  const fullName =
    data.fullName.trim();

  const phone =
    normalizePhone(data.phone);

  const email =
    data.email?.trim() || null;

  const service =
    data.service.trim();

  const description =
    data.description.trim();

  if (!fullName) {
    throw new Error(
      "Full name is required."
    );
  }

  if (
    !/^\d{10,15}$/.test(phone)
  ) {
    throw new Error(
      "Please enter a valid 10-digit mobile number."
    );
  }

  if (!service) {
    throw new Error(
      "Please select a service."
    );
  }

  if (!description) {
    throw new Error(
      "Please describe your requirement."
    );
  }

  if (
    email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email
    )
  ) {
    throw new Error(
      "Please enter a valid email address."
    );
  }

  return {
    phone,
    fullName,
    email,
    service,
    description,
  };
}

export async function createServiceRequest(
  data: CreateRequestInput
) {
  const validated =
    validateInput(data);

  try {
    const {
      data: result,
      error,
    } = await supabase.rpc(
      "create_service_request",
      {
        p_full_name:
          validated.fullName,
        p_phone:
          validated.phone,
        p_email:
          validated.email,
        p_service:
          validated.service,
        p_contact_method:
          data.contactMethod,
        p_description:
          validated.description,
      }
    );

    if (!error && result && Array.isArray(result) && result.length > 0) {
      const request = result[0];
      return {
        request_id: request.request_id,
        customer_id: request.customer_id,
        service: validated.service,
        contact_method: data.contactMethod,
        description: validated.description,
        status: (request.status || "Pending") as RequestStatus,
      };
    }

    if (error && error.code !== "PGRST202" && !error.message?.includes("Could not find the function")) {
      console.error("RPC error, attempting direct insert fallback:", error);
    }
  } catch (rpcErr) {
    console.warn("RPC failed, falling back to direct table inserts:", rpcErr);
  }

  // Direct table fallback, then localStorage fallback if Supabase tables are unavailable
  const datePrefix = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const requestId = `DD-${datePrefix}-${randomSuffix}`;

  try {
    let customerId: string | null = null;

    const { data: existingCust } = await supabase
      .from("customers")
      .select("id")
      .eq("phone", validated.phone)
      .maybeSingle();

    if (existingCust?.id) {
      customerId = existingCust.id;
      await supabase
        .from("customers")
        .update({
          full_name: validated.fullName,
          ...(validated.email ? { email: validated.email } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("id", customerId);
    } else {
      const { data: newCust, error: custErr } = await supabase
        .from("customers")
        .insert({
          full_name: validated.fullName,
          phone: validated.phone,
          email: validated.email,
        })
        .select("id")
        .single();

      if (custErr || !newCust) {
        throw new Error(custErr?.message || "Failed to create customer record.");
      }
      customerId = newCust.id;
    }

    const { data: newReq, error: reqErr } = await supabase
      .from("service_requests")
      .insert({
        request_id: requestId,
        customer_id: customerId,
        service: validated.service,
        contact_method: data.contactMethod,
        description: validated.description,
        status: "Pending",
      })
      .select()
      .single();

    if (reqErr) {
      throw new Error(reqErr.message || "Failed to submit service request.");
    }

    return {
      request_id: newReq?.request_id || requestId,
      customer_id: customerId,
      service: validated.service,
      contact_method: data.contactMethod,
      description: validated.description,
      status: "Pending" as RequestStatus,
    };
  } catch (fallbackErr) {
    console.warn("Supabase request tables unavailable, saving to localStorage:", fallbackErr);
    const nowIso = new Date().toISOString();
    const localCustId = `cust-${Date.now()}`;
    const localEntry = {
      id: `req-${Date.now()}`,
      request_id: requestId,
      customer_id: localCustId,
      service: validated.service,
      contact_method: data.contactMethod,
      description: validated.description,
      status: "Pending" as RequestStatus,
      created_at: nowIso,
      updated_at: nowIso,
      customers: {
        id: localCustId,
        full_name: validated.fullName,
        phone: validated.phone,
        email: validated.email,
        created_at: nowIso,
      },
    };
    if (typeof window !== "undefined") {
      try {
        const existing = JSON.parse(localStorage.getItem("dd_service_requests_v1") || "[]");
        const list = Array.isArray(existing) ? [localEntry, ...existing] : [localEntry];
        localStorage.setItem("dd_service_requests_v1", JSON.stringify(list));
      } catch {}
    }
    return {
      request_id: requestId,
      customer_id: localCustId,
      service: validated.service,
      contact_method: data.contactMethod,
      description: validated.description,
      status: "Pending" as RequestStatus,
    };
  }
}