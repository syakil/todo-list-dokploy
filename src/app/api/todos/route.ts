import { NextRequest, NextResponse } from "next/server";
import { db, Todo } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const todos = db
      .prepare("SELECT id, title, completed, created_at FROM todos ORDER BY id DESC")
      .all() as Todo[];
    return NextResponse.json(todos);
  } catch (error) {
    console.error("GET /api/todos error:", error);
    return NextResponse.json({ error: "Failed to fetch todos" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const result = db
      .prepare("INSERT INTO todos (title, completed) VALUES (?, 0)")
      .run(title);

    const created = db
      .prepare("SELECT id, title, completed, created_at FROM todos WHERE id = ?")
      .get(result.lastInsertRowid) as Todo;

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/todos error:", error);
    return NextResponse.json({ error: "Failed to create todo" }, { status: 500 });
  }
}
