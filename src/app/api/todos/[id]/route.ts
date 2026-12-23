import { NextRequest, NextResponse } from "next/server";
import { db, Todo } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const todoId = Number(id);
    if (!Number.isInteger(todoId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const existing = db
      .prepare("SELECT id, title, completed, created_at FROM todos WHERE id = ?")
      .get(todoId) as Todo | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    const body = await request.json();
    const nextCompleted =
      typeof body?.completed === "boolean"
        ? body.completed
          ? 1
          : 0
        : existing.completed;
    const nextTitle =
      typeof body?.title === "string" && body.title.trim()
        ? body.title.trim()
        : existing.title;

    db.prepare("UPDATE todos SET title = ?, completed = ? WHERE id = ?").run(
      nextTitle,
      nextCompleted,
      todoId
    );

    const updated = db
      .prepare("SELECT id, title, completed, created_at FROM todos WHERE id = ?")
      .get(todoId) as Todo;

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/todos/[id] error:", error);
    return NextResponse.json({ error: "Failed to update todo" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const todoId = Number(id);
    if (!Number.isInteger(todoId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const result = db.prepare("DELETE FROM todos WHERE id = ?").run(todoId);
    if (result.changes === 0) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id: todoId });
  } catch (error) {
    console.error("DELETE /api/todos/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete todo" }, { status: 500 });
  }
}
