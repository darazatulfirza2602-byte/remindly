import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    ActivityIndicator,
} from "react-native";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { PINK } from "../theme";

const PRIORITIES = ["Rendah", "Sedang", "Tinggi"] as const;

type TaskItem = {
    id: string;
    title: string;
    course: string;
    deadline_date: string;
    priority: string;
    is_completed: boolean;
};

export default function TasksScreen({ session }: { session: Session }) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("2026-12-22");
  const [priority, setPriority] = useState<string>("Sedang");
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) setErrorMsg(error.message);
    else setTasks((data as TaskItem[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const resetForm = () => {
    setTitle("");
    setCourse("");
    setDeadlineDate("2026-12-22");
    setPriority("Sedang");
    setEditingId(null);
  };

  const handleSaveTask = async () => {
    setErrorMsg("");
    if (!title.trim() || !course.trim()) {
      setErrorMsg("Judul tugas dan mata kuliah wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const { error } = await supabase
          .from("tasks")
          .update({
            title: title.trim(),
            course: course.trim(),
            deadline_date: deadlineDate.trim() || "2026-12-22",
            priority,
          })
          .eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("tasks").insert({
          user_id: session.user.id,
          title: title.trim(),
          course: course.trim(),
          deadline_date: deadlineDate.trim() || "2026-12-22",
          priority,
        });
        if (error) throw error;
      }
      resetForm();
      await loadTasks();
    } catch (err: any) {
      setErrorMsg(err?.message || "Gagal menyimpan tugas.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDone = async (item: TaskItem) => {
    const { error } = await supabase
      .from("tasks")
      .update({ is_completed: !item.is_completed })
      .eq("id", item.id);
    if (error) setErrorMsg(error.message);
    else loadTasks();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) setErrorMsg(error.message);
    else loadTasks();
  };

  const startEdit = (item: TaskItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCourse(item.course);
    setDeadlineDate(item.deadline_date || "");
    setPriority(item.priority || "Sedang");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Halo, Tugasmu</Text>
          <Text style={styles.email} numberOfLines={1}>
            {session.user.email}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => supabase.auth.signOut()}
        >
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>
          {editingId ? "Edit Tugas" : "Tambah Tugas Baru"}
        </Text>
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <TextInput
          style={styles.input}
          placeholder="Judul tugas"
          placeholderTextColor={PINK.muted}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={styles.input}
          placeholder="Mata kuliah"
          placeholderTextColor={PINK.muted}
          value={course}
          onChangeText={setCourse}
        />
        <TextInput
          style={styles.input}
          placeholder="Deadline (YYYY-MM-DD)"
          placeholderTextColor={PINK.muted}
          value={deadlineDate}
          onChangeText={setDeadlineDate}
        />

        <View style={styles.priorityRow}>
          {PRIORITIES.map((p) => {
            const active = priority === p;
            return (
              <TouchableOpacity
                key={p}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setPriority(p)}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSaveTask}
            disabled={saving}
          >
            <Text style={styles.saveBtnText}>
              {saving
                ? "Menyimpan..."
                : editingId
                  ? "Simpan Perubahan"
                  : "Tambah"}
            </Text>
          </TouchableOpacity>
          {editingId ? (
            <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
              <Text style={styles.cancelText}>Batal</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={PINK.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 32 }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Belum ada tugas. Yuk tambah di atas!
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.taskCard}>
              <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() => handleToggleDone(item)}
              >
                <Text
                  style={[
                    styles.taskTitle,
                    item.is_completed && styles.taskDone,
                  ]}
                >
                  {item.is_completed ? "✓ " : "○ "}
                  {item.title}
                </Text>
                <Text style={styles.taskMeta}>
                  {item.course} • {item.priority} • {item.deadline_date}
                </Text>
              </TouchableOpacity>
              <View style={styles.itemActions}>
                <TouchableOpacity onPress={() => startEdit(item)}>
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Text style={styles.delText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PINK.bg, padding: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: PINK.card,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PINK.border,
    marginBottom: 14,
  },
  greeting: { fontSize: 18, fontWeight: "800", color: PINK.primaryDark },
  email: { fontSize: 12, color: PINK.muted, marginTop: 2 },
  logoutBtn: {
    backgroundColor: PINK.softPink,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  logoutText: { color: PINK.primaryDark, fontWeight: "700", fontSize: 13 },
  formCard: {
    backgroundColor: PINK.card,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PINK.border,
    marginBottom: 14,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: PINK.primaryDark,
    marginBottom: 10,
  },
  errorBox: {
    backgroundColor: PINK.dangerBg,
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  errorText: { color: PINK.dangerText, fontSize: 12 },
  input: {
    backgroundColor: PINK.bg,
    borderWidth: 1,
    borderColor: PINK.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    color: PINK.text,
  },
  priorityRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: PINK.softPink,
  },
  chipActive: { backgroundColor: PINK.primary },
  chipText: { color: PINK.primaryDark, fontSize: 12, fontWeight: "600" },
  chipTextActive: { color: "#fff" },
  actionRow: { flexDirection: "row", gap: 10 },
  saveBtn: {
    flex: 1,
    backgroundColor: PINK.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  saveBtnText: { color: "#fff", fontWeight: "700" },
  cancelBtn: {
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: PINK.softPink,
  },
  cancelText: { color: PINK.primaryDark, fontWeight: "600" },
  taskCard: {
    backgroundColor: PINK.card,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PINK.border,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  taskTitle: { fontSize: 15, fontWeight: "700", color: PINK.text },
  taskDone: { textDecorationLine: "line-through", color: PINK.muted },
  taskMeta: { fontSize: 12, color: PINK.muted, marginTop: 4 },
  itemActions: { gap: 8, alignItems: "flex-end" },
  editText: { color: PINK.primary, fontWeight: "700", fontSize: 13 },
  delText: { color: PINK.dangerText, fontWeight: "700", fontSize: 13 },
  empty: { textAlign: "center", color: PINK.muted, marginTop: 24 },
});
