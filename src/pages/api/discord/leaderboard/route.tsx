import { NextResponse } from "next/server";

export async function GET() {

 const campaignCode = "XHARRY"; // replace with your campaign code
  const token = "1e8041ccebdb6111069549abce2e82281046386e9a0e4963c34d01ef99eed2a836e6ac8b0d2664324fcd133fa2d26326"; // your token
  try {
    debugger;
    const res = await fetch(
           `https://affiliate.stake.com/api/leaderboard?campaignCode=${campaignCode}`,
      {
        headers: {
        "Authorization": `Bearer ${token}`, // ✅ must be Bearer
          "Content-Type": "application/json",
        },
        cache: "no-store", // always fresh
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: `Stake API failed: ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
