"use client";

import { FormEvent, useEffect, useState } from "react";

interface Todo {
  id: number;
  title: string;
  completed: number;
  created_at: string;
}

type Filter = "all" | "active" | "completed";

export default function HomePage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchTodos() {
    try {
      setError(null);
      const res = await fetch("/api/todos", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat data todo");
      const data = (await res.json()) as Todo[];
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      if (!res.ok) throw new Error("Gagal menambah todo");
      const created = (await res.json()) as Todo;
      setTodos((prev) => [created, ...prev]);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah todo");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(todo: Todo) {
    const nextCompleted = todo.completed ? false : true;
    try {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: nextCompleted }),
      });
      if (!res.ok) throw new Error("Gagal memperbarui todo");
      const updated = (await res.json()) as Todo;
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui todo");
    }
  }

  async function handleDelete(id: number) {
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus todo");
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus todo");
    }
  }

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return Boolean(t.completed);
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <main className="container">
      <header className="header">
        <span className="badge">Dokploy Demo • Next.js + SQLite</span>
        <h1>Todo List</h1>
        <p>Data disimpan persisten di SQLite (<code>/app/data/todos.db</code>).</p>
      </header>

      <section className="card">
        <form className="form" onSubmit={handleAdd}>
          <input
            type="text"
            className="input"
            placeholder="Tambah tugas baru..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
          <button type="submit" className="btn-add" disabled={submitting || !title.trim()}>
            {submitting ? "..." : "Tambah"}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        <div className="filters">
          <span>{activeCount} tugas tersisa</span>
          <div className="filter-tabs">
            {(["all", "active", "completed"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-btn ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "Semua" : f === "active" ? "Aktif" : "Selesai"}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="empty">Memuat data...</div>
        ) : filteredTodos.length === 0 ? (
          <div className="empty">Belum ada tugas di kategori ini.</div>
        ) : (
          <ul className="todo-list">
            {filteredTodos.map((todo) => (
              <li key={todo.id} className="todo-item">
                <label className="todo-left">
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={Boolean(todo.completed)}
                    onChange={() => handleToggle(todo)}
                  />
                  <span className={`todo-title ${todo.completed ? "done" : ""}`}>
                    {todo.title}
                  </span>
                </label>
                <button
                  type="button"
                  className="btn-del"
                  onClick={() => handleDelete(todo.id)}
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
