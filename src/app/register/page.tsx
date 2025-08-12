"use client";
import styles from "./register.module.css";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setServerError("");
    if (form.password !== form.confirm) {
      setErrors({ ...errors, confirm: "Konfirmasi password tidak cocok" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, password: form.password })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || {});
        setServerError(data.error || "Gagal mendaftar");
      } else {
        router.replace("/login");
      }
    } catch (err) {
      setServerError("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoWrap}>
          <div className={styles.logo}>
            <span role="img" aria-label="search">🔍</span>
          </div>
          <h1 className={styles.title}>Cariin</h1>
          <p className={styles.subtitle}>Cari Harga Termurah</p>
        </div>
        <form className={styles.form} autoComplete="off" onSubmit={handleSubmit}>
          <input name="name" type="text" placeholder="Masukkan nama lengkap" className={styles.input} value={form.name} onChange={handleChange} required />
          {errors.name && <div className={styles.error}>{errors.name}</div>}
          <input name="email" type="email" placeholder="Masukkan email" className={styles.input} value={form.email} onChange={handleChange} required />
          {errors.email && <div className={styles.error}>{errors.email}</div>}
          <input name="phone" type="tel" placeholder="Masukkan nomer telephone" className={styles.input} value={form.phone} onChange={handleChange} required />
          {errors.phone && <div className={styles.error}>{errors.phone}</div>}
          <input name="password" type="password" placeholder="Buat password" className={styles.input} value={form.password} onChange={handleChange} required />
          {errors.password && <div className={styles.error}>{errors.password}</div>}
          <input name="confirm" type="password" placeholder="Ulangi password" className={styles.input} value={form.confirm} onChange={handleChange} required />
          {errors.confirm && <div className={styles.error}>{errors.confirm}</div>}
          <button type="submit" className={styles.button} disabled={loading}>{loading ? "Mendaftar..." : "Daftar"}</button>
          {serverError && <div className={styles.error} style={{marginTop:8}}>{serverError}</div>}
        </form>
        <div className={styles.bottomText}>
          Sudah punya akun? <Link href="/login">Masuk</Link>
        </div>
      </div>
    </div>
  );
} 