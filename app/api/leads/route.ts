import { NALLURHALLI } from "@/app/data/constants";
import { UTM_FIELDS } from "@/app/data/utm";

export async function POST(request: Request) {
    const data = await request.json().catch(() => null);
    const name = typeof data?.name === "string" ? data.name.trim() : "";
    const email = typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
    const mobile = typeof data?.mobile_number === "string"
        ? data.mobile_number.replace(/\s/g, "")
        : "";
    const attribution = Object.fromEntries(UTM_FIELDS.map(field => [
        field, typeof data?.[field] === "string" ? data[field].trim().slice(0, 500) : "",
    ]));

    if (name.length < 2 || name.length > 150 || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+91\d{10}$/.test(mobile)) {
        return Response.json({ message: "Enter a valid name, email, and mobile number." }, { status: 400 });
    }

    const apiBaseUrl = process.env.PHOENIX_LEADS_API_BASE_URL ??
        (process.env.NODE_ENV === "development" ? "http://localhost:8000/api/v1" : "");
    if (!apiBaseUrl) {
        return Response.json({ message: "Online enquiries are temporarily unavailable." }, { status: 503 });
    }

    try {
        const response = await fetch(`${apiBaseUrl.replace(/\/+$/, "")}/phoenix-fitness/branch/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Client-Key": process.env.PHOENIX_LEADS_CLIENT_KEY || "phoenix_fitness",
            },
            body: JSON.stringify({
                requestId: crypto.randomUUID(),
                name,
                email,
                mobile_number: mobile,
                branch: NALLURHALLI.name,
                ...attribution,
                utm_source: attribution.utm_source || "website",
            }),
            signal: AbortSignal.timeout(20000),
        });
        const result = await response.json();

        if (response.ok && result?.success === true) {
            return Response.json({ ok: true });
        }
        console.error("Phoenix Fitness branch intake rejected the submission:", response.status);
    } catch (error) {
        console.error("Phoenix Fitness branch intake request failed:", error);
    }

    return Response.json(
        { message: "Could not save your registration. Please try again." },
        { status: 502 },
    );
}
