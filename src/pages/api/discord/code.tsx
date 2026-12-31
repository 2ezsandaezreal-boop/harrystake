import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: { code: string } }
) {
  const { code } = params;

  try {
    const res = await fetch(
      `https://discord.com/api/v10/invites/${code}?with_counts=true`,
      { headers: { "Accept": "application/json" }, cache: "no-store" }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch invite" }, { status: res.status });
    }

    const data = await res.json();

    return NextResponse.json({
      guildName: data.guild?.name ?? null,
      approxMembers: data.approximate_member_count ?? null,
      approxOnline: data.approximate_presence_count ?? null,
    });
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
