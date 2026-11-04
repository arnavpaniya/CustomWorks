import { NextResponse } from "next/server";
import { normalizeStateName, normalizeCityName, getFastPincodeEstimate } from "@/lib/india-locations";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pincode: string }> }
) {
  const resolvedParams = await params;
  const rawPincode = resolvedParams.pincode || "";
  const cleanPin = rawPincode.trim().replace(/\D/g, "");

  if (cleanPin.length !== 6) {
    return NextResponse.json(
      { success: false, error: "Invalid pincode. Must be 6 digits." },
      { status: 400 }
    );
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: 604800 }, // Cache 7 days
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data[0]?.Status === "Success" && Array.isArray(data[0]?.PostOffice) && data[0].PostOffice.length > 0) {
        const primaryPo = data[0].PostOffice[0];
        const rawState = primaryPo.State || "";
        const rawDistrict = primaryPo.District || primaryPo.Name || "";

        const state = normalizeStateName(rawState);
        const city = normalizeCityName(rawDistrict, state);

        return NextResponse.json(
          {
            success: true,
            pincode: cleanPin,
            state,
            city,
            district: rawDistrict,
            postOffices: data[0].PostOffice.map((po: any) => po.Name),
          },
          {
            headers: {
              "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=86400",
            },
          }
        );
      }
    }
  } catch (err) {
    // Timeout or network error, proceed to fallback
  }

  // Fallback to static prefix estimates
  const fast = getFastPincodeEstimate(cleanPin);
  if (fast && fast.state) {
    return NextResponse.json({
      success: true,
      pincode: cleanPin,
      state: fast.state,
      city: fast.city || "",
      fallback: true,
    });
  }

  return NextResponse.json(
    { success: false, error: "Pincode not found" },
    { status: 404 }
  );
}
