import { NextRequest, NextResponse } from "next/server";
import { askChessCoach, CoachRequest } from "@/lib/coach/coach-service";

export async function POST(request: NextRequest) {
  try {
    const body: CoachRequest = await request.json();

    if (!body || !body.fen || !body.userQuestion) {
      return NextResponse.json(
        { error: "Invalid request. 'fen' and 'userQuestion' are required." },
        { status: 400 }
      );
    }

    // Rate-limiting check / length sanitization
    if (body.userQuestion.length > 500) {
      return NextResponse.json(
        { error: "Question exceeds maximum allowed length of 500 characters." },
        { status: 400 }
      );
    }

    const response = await askChessCoach(body);

    return NextResponse.json(response);
  } catch (error) {
    console.error("[Coach API error]", error);
    return NextResponse.json(
      { error: "Internal coach service error. Please try again." },
      { status: 500 }
    );
  }
}
