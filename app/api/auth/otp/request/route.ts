import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { errorBody } from "@/lib/server/errors";
import { sendEmailOtp } from "@/lib/server/email-otp.service";

const schema = z.object({
  email: z.string().email().transform((email) => email.trim().toLowerCase()),
  purpose: z.enum(["login", "register"]),
});

export async function POST(req: NextRequest) {
  try {
    const input = schema.parse(await req.json());
    const result = await sendEmailOtp(input.email, input.purpose);
    return NextResponse.json({
      sent: result.sent,
      message: "If this address can receive a code, check your inbox and spam folder.",
    });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
