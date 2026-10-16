
import { NextResponse } from "next/server";
import { quoteSchema } from "@/lib/quoteSchema";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const captchaToken = formData.get("captchaToken");
    const secret = process.env.TURNSTILE_SECRET_KEY;

    if (
      typeof captchaToken !== "string" ||
      !captchaToken ||
      !secret
    ) {
      return NextResponse.json(
        { error: "Security verification required" },
        { status: 400 }
      );
    }

    const verification = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret,
          response: captchaToken
        }),
        cache: "no-store"
      }
    );

    if (!verification.ok) {
      return NextResponse.json(
        { error: "Verification unavailable" },
        { status: 503 }
      );
    }

    const result = await verification.json();

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid CAPTCHA" },
        { status: 403 }
      );
    }

    const data = quoteSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      company: formData.get("company"),
      languagePair: formData.get("languagePair"),
      service: formData.get("service"),
      deadline: formData.get("deadline"),
      description: formData.get("description")
    });

    if (!data.success) {
      return NextResponse.json(
        { error: "Invalid form data" },
        { status: 400 }
      );
    }

    // Uploads are not accepted by this endpoint yet.
    const files = formData.getAll("files");

    if (files.length > 0) {
      return NextResponse.json(
        { error: "File storage is not configured yet" },
        { status: 501 }
      );
    }

    // TODO: Save validated requests to a private database.
    // Do not log personal data or document contents.

    return NextResponse.json(
      { message: "Validation successful; persistence not configured" },
      { status: 501 }
    );

  } catch {
    return NextResponse.json(
      { error: "Unable to process request" },
      { status: 500 }
    );
  }
}
