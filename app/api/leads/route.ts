import { NALLURHALLI } from "@/app/data/constants";
import { UTM_FIELDS } from "@/app/data/utm";

const appsScriptUrl = "https://script.google.com/macros/s/AKfycbzLlJeBBhtpNSWz4lRdUUBbLgsMmfe0m2QONz16sFjgC_TgKvHnQuNLUIL3eCFWMW9M3Q/exec";

export async function POST(request: Request) {
    const data = await request.json().catch(() => null);
    const name = typeof data?.name === "string" ? data.name.trim() : "";
    const mobile = typeof data?.mobile_number === "string"
        ? data.mobile_number.replace(/\s/g, "")
        : "";
    const attribution = Object.fromEntries(UTM_FIELDS.map(field => [
        field, typeof data?.[field] === "string" ? data[field].trim() : "",
    ]));

    if (name.length < 2 || !/^\+91\d{10}$/.test(mobile)) {
        return Response.json({ message: "Enter a valid name and mobile number." }, { status: 400 });
    }

    try {
        const response = await fetch(appsScriptUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                mobile_number: mobile,
                branch: NALLURHALLI.name,
                ...attribution,
                utm_source: attribution.utm_source || "website",
            }),
            signal: AbortSignal.timeout(20000),
        });
        const result = await response.json();

        if (response.ok && result?.ok === true) {
            return Response.json({ ok: true });
        }
    } catch (error) {
        console.error("Apps Script lead submission failed:", error);
    }

    return Response.json(
        { message: "Could not save your registration. Please try again." },
        { status: 502 },
    );
}
