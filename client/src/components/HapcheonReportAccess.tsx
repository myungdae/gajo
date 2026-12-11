import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api } from "../api/client";

const TOKEN_KEY = "copilot-access-token";
const PRINCIPAL_KEY = "copilot-principal";

export const hapcheonReportHeaders = () => ({
  Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY) || ""}`,
});

export default function HapcheonReportAccess({ children }: { children: ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const verify = async (token: string) => {
    const { data } = await api.get("/admin/regions", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!Array.isArray(data) || !data.some((region) => region.id === "hapcheon"))
      throw new Error("scope");
    setAllowed(true);
  };

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY) || "";
    if (!token) {
      setChecking(false);
      return;
    }
    verify(token).catch(() => {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(PRINCIPAL_KEY);
      setError("로그인이 만료되었거나 합천 열람 권한이 없습니다.");
    }).finally(() => setChecking(false));
  }, []);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setChecking(true);
    setError("");
    try {
      const { data } = await api.post("/copilot/auth/login", { username, password });
      const principal = data?.principal;
      if (!data?.accessToken || !["REGIONAL_MANAGER", "PLATFORM_ADMIN"].includes(principal?.role))
        throw new Error("role");
      sessionStorage.setItem(TOKEN_KEY, data.accessToken);
      sessionStorage.setItem(PRINCIPAL_KEY, JSON.stringify(principal));
      await verify(data.accessToken);
      setPassword("");
    } catch {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(PRINCIPAL_KEY);
      setError("아이디·비밀번호 또는 합천 열람 권한을 확인해 주세요.");
    } finally {
      setChecking(false);
    }
  };

  if (allowed) return <>{children}</>;
  return (
    <main className="report-access">
      <section>
        <small>HAPCHEON POLICY REPORT</small>
        <h1>합천 정책 리포트 로그인</h1>
        <p>합천군 담당자에게 발급된 계정으로 로그인해 주세요.</p>
        <form onSubmit={login}>
          <label>아이디<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} /></label>
          <label>비밀번호<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button disabled={checking || !username || !password}>{checking ? "확인 중…" : "로그인"}</button>
        </form>
        {error && <p role="alert">{error}</p>}
        <small>최초 로그인 후 관리자 화면의 ‘내 비밀번호 변경’에서 본인만의 비밀번호로 바꿀 수 있습니다.</small>
      </section>
    </main>
  );
}
